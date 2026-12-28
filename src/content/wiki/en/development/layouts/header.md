---
title: Header
description: Development notes on the header.
order: 2
tags: [Development notes]
date: 2026-10-20
updated: 2026-12-25
stableId: b4b396d8-1fda-48ac-9609-e1f9b46fad71
---
`@layouts/Header.astro` is the header layout component.

## Props
```ts
interface Props {
    locale: Locale;
    links?: {locale: Locale, href: string }[];
}
const { locale, links = [] }: Props = Astro.props;
```
- `locale`: The page locale
- `links`: Per-locale URLs used in the language switcher menu. `switchLinks` (or `alternateLinks` if there are none) is passed from [[MainLayout.astro]].

## Skip link
A skip link to the main content, for keyboard operation, is placed first.

```astro
<a href="#main-content" class="skip-link">
    {t('header.skip', locale)}
</a>
<header class="site-header">
    /* ここにヘッダー内容を記述 */
</header>
```

```css
.skip-link {
    position: absolute;
    left: 8px;
    top: -100px;
    z-index: calc(var(--z-header) + 1);
    padding: 8px 12px;
    background-color: var(--color-bg);
    color: var(--color-accent-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
}

.skip-link:focus {
    top: 8px;
}
```

The header styles are described in the `.site-header` class.
`position: sticky;` is specified so that the header follows when scrolling.

```css
.site-header {
    position: sticky;
    top: 0;
    z-index: var(--z-header);
    height: var(--header-height);
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 0 20px;
    background-color: var(--color-bg);
    border-bottom: 1px solid var(--color-border);
}

@media (--sidebar-collapsed) {
    .site-header {
        gap: 8px;
        padding: 0 12px;
    }
}

/* キーボードフォーカス */
.site-header :is(a, button):focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
}

/* ヘッダー内容その縮小防止 */
.site-header > :not(.header-site-title) {
    flex-shrink: 0;
}
```

## Sidebar toggle
### Sidebar toggle button
A button for toggling the sidebar is placed.
It is shown only under `--sidebar-collapsed` (a [[PostCSS]] custom media query).

```astro
<header class="site-header">
    <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-label={t('header.sidebar.toggle', locale)} aria-expanded="false" aria-controls="sidebar">
        <i class="fas fa-bars" aria-hidden="true"></i>
    </button>
</header>
```

```css
.sidebar-toggle {
    display: none;
    background: none;
    border: none;
    cursor: pointer;
    min-width: 40px;
    min-height: 40px;
    align-items: center;
    justify-content: center;
    color: var(--color-text-muted);
    font-size: 1.1rem;
}

@media (--sidebar-collapsed) {
    .sidebar-toggle {
        display: flex;
    }
}

.sidebar-toggle:hover {
    color: var(--color-text);
}
```

### Sidebar toggle script
The behavior is handled by `setupSidebarToggle()` in the [[Sidebar script]]. It opens and closes on button click and updates `aria-expanded` and the icon (`fa-bars` / `fa-xmark`), closes on outside click, the Escape key, and exceeding the breakpoint, and performs mutual exclusion with the subpanel (the `drawer:open` event).

## Top link
A link to the top page is described.
The site title is written with the translation function and links to the per-locale top page.

```astro
<header class="site-header">
    <a href={localeBaseUrl} class="header-site-title">
        {t('site.title', locale)}
    </a>
</header>
```
- `localeBaseUrl` is obtained with <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code>.

```css
.header-site-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--color-accent-text);
    text-decoration: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
    flex: 0 1 auto;
}
```

## Header navigation
The items described in `@layouts/header.nav.ts` are placed as navigation.

### Navigation type definition
The type of a navigation item is defined.
The navigation target path, the translation key for display, the icon (a Font Awesome class), and the matching specification (exact match when true) are specified.

```ts
export type HeaderNavItem = {
    path: string;
    i18nKey: TranslationKey;
    icon?: string;
    exact?: boolean;
}
```

### Navigation item configuration
The navigation items are described.

```ts
export const headerNavItems: HeaderNavItem[] = [
    { path: '/', i18nKey: 'header.nav.home', icon: 'fas fa-house', exact: true },
    { path: '/category', i18nKey: 'header.nav.category', icon: 'fas fa-folder' },
    { path: '/tag', i18nKey: 'header.nav.tag', icon: 'fas fa-tags' },
    { path: '/pages', i18nKey: 'pages.title', icon: 'fas fa-list' },
    { path: '/graph', i18nKey: 'header.nav.graph', icon: 'fas fa-diagram-project' }
]
```

### Navigation display

The navigation items are loaded and displayed in a loop.

```astro
---
const currentPath = getCurrentPath(Astro.url);
const navItems = headerNavItems.map((item) => ({
    ...item,
    href: getLocalePathUrl(locale, item.path),
    active: isPathActive(item.path, currentPath, item.exact),
}));
---
<header class="site-header">
    <nav class="header-nav" aria-label={t('header.nav.title', locale)}>
        {navItems.map((item) => (
            <a href={item.href} class:list={['header-nav-link', { active: item.active, 'has-icon': !!item.icon }]} aria-current={item.active ? "page" : undefined}>
                {item.icon && <i class={item.icon} aria-hidden="true"></i>}
                <span class="header-nav-label">
                    {t(item.i18nKey, locale)}
                </span>
            </a>
        ))}
    </nav>
</header>
```
1. Each item's `href` is made into a locale-prefixed URL with <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code>.
2. Whether it is the current page is determined with <code>[[path.ts#isPathActive|isPathActive()]]</code>, and the `active` class and `aria-current` are added.

```css
.header-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
    flex-shrink: 0;
}

.header-nav a {
    position: relative;
    display: flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    font-size: 0.875rem;
    color: var(--color-text-muted);
    text-decoration: none;
    transition: var(--transition);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

@media (--sidebar-collapsed) {
    .header-nav {
        display: none;
    }
}

.header-nav a:hover {
    background-color: var(--color-bg-hover);
    color: var(--color-text);
}

.header-nav a.active {
    background-color: var(--color-bg-accent);
    color: var(--color-accent-text);
}

.header-nav-link.has-icon .header-nav-label {
    margin-left: 4px;
}

@media (--header-compact) {
    .header-nav-link.has-icon .header-nav-label {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }
}
```

## Header search
A search form (`#header-search`, `role="search"`) is placed between the site title and the navigation. The submission target is the [[Search page]] of that locale, and the input field's `name="q"` becomes the initial query. Even with JavaScript disabled, pressing Enter navigates to the search page.

- The input is an ordinary search input, and candidates are shown in a dropdown that is an ordinary list with links (initially `hidden`). The combobox/listbox pattern is not used.
- The locale, the no-results text, and the "view all results" text are passed to the script via the `data-locale` / `data-no-results` / `data-view-all` attributes.
- The behavior (lazy loading of the index, a dropdown of the top 8 results, up/down key selection, ignoring keys during IME composition) is handled by `setupHeaderSearch()` in the [[Search scripts]]. See the [[Search library]] for the search specification.

## Theme toggle
## Theme toggle button
A button for toggling the theme is placed.

```astro
<header class="site-header">
    <button type="button" class="theme-toggle" id="theme-toggle" aria-label={t('header.theme.toggle', locale)}>
        <i class="fas fa-moon theme-icon-light" aria-hidden="true"></i>
        <i class="fas fa-sun theme-icon-dark" aria-hidden="true"></i>
    </button>
</header>
```

```css
.theme-toggle {
    background: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    padding: 0 9px;
    height: 36px;
    gap: 5px;
    white-space: nowrap;
    font-size: 1rem;
    cursor: pointer;
    color: var(--color-text-muted);
    transition: var(--transition);
}

@media (--sidebar-collapsed) {
    .theme-toggle {
        margin-left: auto;
    }
}

.theme-toggle:hover {
    background-color: var(--color-bg-hover);
    color: var(--color-text);
    border-color: var(--color-border-hover);
}
```

The icon of the theme toggle button is also switched according to the current theme.

```css
.theme-toggle .theme-icon-light {
    display: inline;
}

.theme-toggle .theme-icon-dark {
    display: none;
}

:root[data-theme="dark"] .theme-toggle .theme-icon-light {
    display: none;
}

:root[data-theme="dark"] .theme-toggle .theme-icon-dark {
    display: inline;
}
```

### Theme initialization
In `MainLayout.astro`, the theme initialization process is described in an inline script.
The initial value of the theme prefers the theme saved by the user (`localStorage`), and if it does not exist, it is determined from the browser setting (`prefers-color-scheme`).

```astro
<script is:inline>
    (function() {
        let savedTheme = null;
        try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        }
    })();
</script>
```
- Since it runs before rendering, no flicker (FOUC) occurs when switching the theme.

### Theme control script
The button behavior is handled by `setupThemeToggle()` in the [[Theme script]]. On click it switches `data-theme` and saves it with `setLocalStorage()` from [[Local storage]].

## Language switcher
When there are two or more supported locales, a dropdown for switching the language is installed. It opens and closes with a `<details>` element, and direct links to each language are listed.

```astro
---
const showLanguageSwitcher: boolean = locales.length > 1;
---
{ showLanguageSwitcher && (
    <details class="language-switcher">
        <summary title={t('header.language.select', locale)}>
            <i class="fas fa-language" aria-hidden="true"></i>
            <span lang={locale}>
                {t('lang.name', locale)}
            </span>
            <i class="fas fa-chevron-down language-switcher-arrow" aria-hidden="true"></i>
        </summary>
        <ul class="language-switcher-menu">
            {locales.map((loc) => {
                const href = links.find((l) => l.locale === loc)?.href;
                return href && (
                    <li>
                        <a href={href} hreflang={loc} lang={loc} aria-current={loc === locale ? 'true' : undefined} aria-label={t(`lang.name`, loc)}>
                            {t('lang.name', loc)}
                        </a>
                    </li>
                )
            })}
        </ul>
    </details>
)}
```
1. The current locale name is shown in the `summary`.
2. Each menu item looks up the URL of the corresponding locale from `links` and makes it a link. Locales without a URL are not shown.
3. `aria-current="true"` is added to the current locale.

```css
.language-switcher {
    position: relative;
    display: flex;
    align-items: center;
    background: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    gap: 5px;
    padding: 0 9px;
    height: 36px;
    color: var(--color-text-muted);
    font-size: 1rem;
    transition: var(--transition);
}

.language-switcher:hover {
    color: var(--color-text);
}

.language-switcher > summary {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 34px;
    list-style: none;
    cursor: pointer;
    font-weight: 700;
}
.language-switcher > summary::-webkit-details-marker {
    display: none;
}

.language-switcher:has(> summary:focus-visible) {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
}

.language-switcher-menu {
    position: absolute;
    right: 0;
    top: calc(100% + 4px);
    min-width: 100%;
    list-style: none;
    padding: 4px;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
    z-index: var(--z-drawer);
}
.language-switcher-menu a {
    display: block;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    color: var(--color-text);
    text-decoration: none;
    white-space: nowrap;
}
.language-switcher-menu a:hover,
.language-switcher-menu a[aria-current] {
    background-color: var(--color-bg-accent);
}

.language-switcher-arrow {
    font-size: 0.6rem;
}
```

### Language switch script
The behavior is handled by `setupLanguageSwitch()` in the [[Language switch script]]. Clicking a language link saves the selected locale to localStorage, and clicking outside the menu or pressing the Escape key closes the menu (on Escape, focus returns to the `summary`). The navigation itself is ordinary link navigation.


With JavaScript disabled, on mobile the search form and header navigation can be opened and closed as a panel directly under the header with a checkbox-based label (search itself navigates to the search page by form submission). The subpanel (table of contents) can likewise be opened with a checkbox. With JS enabled, the labels are hidden and the conventional button behavior remains.
