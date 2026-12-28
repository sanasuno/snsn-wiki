---
title: Kaplinio
description: Disvolvigaj notoj pri la kaplinio.
order: 2
tags: [Disvolvigaj notoj]
date: 2026-10-20
updated: 2026-12-25
stableId: b4b396d8-1fda-48ac-9609-e1f9b46fad71
---
`@layouts/Header.astro` estas la kaplinia aranĝa komponanto.

## Props
```ts
interface Props {
    locale: Locale;
    links?: {locale: Locale, href: string }[];
}
const { locale, links = [] }: Props = Astro.props;
```
- `locale`: La paĝa lokaĵo
- `links`: Laŭlokaĵaj URL-oj uzataj en la lingvoŝanĝila menuo. `switchLinks` (aŭ `alternateLinks`, se neniuj ekzistas) estas transdonata el [[MainLayout.astro]].

## Saltligilo
Saltligilo al la ĉefa enhavo, por klavara funkciigo, estas metata unue.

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

La kapliniaj stiloj estas priskribitaj en la klaso `.site-header`.
`position: sticky;` estas specifata, tiel ke la kaplinio sekvas dum rulumado.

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

## Flankbreta ŝaltilo
### Flankbreta ŝaltbutono
Butono por ŝalti la flankbreton estas metata.
Ĝi estas montrata nur sub `--sidebar-collapsed` (propra mediodemando de [[PostCSS]]).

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

### Flankbreta ŝaltskripto
La konduton prizorgas `setupSidebarToggle()` en la [[Flankbreta skripto]]. Ĝi malfermas kaj fermas ĉe butona klako kaj ĝisdatigas `aria-expanded` kaj la piktogramon (`fa-bars` / `fa-xmark`), fermas ĉe ekstera klako, la klavo Escape kaj superado de la rompopunkto, kaj faras reciprokan ekskludadon kun la subpanelo (la evento `drawer:open`).

## Ĉefpaĝa ligilo
Ligilo al la ĉefpaĝo estas priskribata.
La reteja titolo estas skribata per la traduka funkcio kaj ligas al la laŭlokaĵa ĉefpaĝo.

```astro
<header class="site-header">
    <a href={localeBaseUrl} class="header-site-title">
        {t('site.title', locale)}
    </a>
</header>
```
- `localeBaseUrl` estas akirata per <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code>.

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

## Kaplinia navigado
La eroj priskribitaj en `@layouts/header.nav.ts` estas metitaj kiel navigado.

### Difino de navigada tipo
La tipo de navigada ero estas difinata.
La navigada cela vojo, la tradukŝlosilo por montro, la piktogramo (klaso de Font Awesome) kaj la kongrua specifo (ekzakta kongruo, kiam true) estas specifataj.

```ts
export type HeaderNavItem = {
    path: string;
    i18nKey: TranslationKey;
    icon?: string;
    exact?: boolean;
}
```

### Agordo de navigadaj eroj
La navigadaj eroj estas priskribitaj.

```ts
export const headerNavItems: HeaderNavItem[] = [
    { path: '/', i18nKey: 'header.nav.home', icon: 'fas fa-house', exact: true },
    { path: '/category', i18nKey: 'header.nav.category', icon: 'fas fa-folder' },
    { path: '/tag', i18nKey: 'header.nav.tag', icon: 'fas fa-tags' },
    { path: '/pages', i18nKey: 'pages.title', icon: 'fas fa-list' },
    { path: '/graph', i18nKey: 'header.nav.graph', icon: 'fas fa-diagram-project' }
]
```

### Navigada montro

La navigadaj eroj estas ŝargataj kaj montrataj en ciklo.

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
1. La `href` de ĉiu ero estas farata lokaĵa URL per <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code>.
2. Ĉu temas pri la nuna paĝo estas determinata per <code>[[path.ts#isPathActive|isPathActive()]]</code>, kaj la klaso `active` kaj `aria-current` estas aldonataj.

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

## Kaplinia serĉo
Serĉformularo (`#header-search`, `role="search"`) estas metata inter la reteja titolo kaj la navigado. La sendocelo estas la [[Serĉpaĝo]] de tiu lokaĵo, kaj la `name="q"` de la eniga kampo fariĝas la komenca demando. Eĉ kun JavaScript malŝaltita, premado de Enter navigas al la serĉpaĝo.

- La enigo estas ordinara serĉenigo, kaj kandidatoj estas montrataj en falmenuo, kiu estas ordinara listo kun ligiloj (komence `hidden`). La combobox/listbox-ŝablono ne estas uzata.
- La lokaĵo, la teksto por senrezulto kaj la teksto «vidi ĉiujn rezultojn» estas transdonataj al la skripto per la atributoj `data-locale` / `data-no-results` / `data-view-all`.
- La konduton (malfrua ŝargado de la indekso, falmenuo de la supraj 8 rezultoj, elekto per supraj/malsupraj klavoj, ignorado de klavoj dum IME-komponado) prizorgas `setupHeaderSearch()` en la [[Serĉaj skriptoj]]. Vidu la [[Serĉa biblioteko]] por la serĉa specifo.

## Tema ŝaltilo
## Tema ŝaltbutono
Butono por ŝalti la temon estas metata.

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

La piktogramo de la tema ŝaltbutono estas ankaŭ ŝanĝata laŭ la nuna temo.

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

### Tema pravalorizo
En `MainLayout.astro`, la tema pravaloriza procezo estas priskribata en enlinia skripto.
La komenca valoro de la temo preferas la temon konservitan de la uzanto (`localStorage`), kaj se ĝi ne ekzistas, ĝi estas determinata el la retumila agordo (`prefers-color-scheme`).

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
- Ĉar ĝi funkcias antaŭ bildigo, neniu trembrilo (FOUC) okazas dum tema ŝanĝado.

### Tema regskripto
La butonan konduton prizorgas `setupThemeToggle()` en la [[Tema skripto]]. Ĉe klako ĝi ŝanĝas `data-theme` kaj konservas ĝin per `setLocalStorage()` el [[Loka konservado]].

## Lingvoŝanĝilo
Kiam du aŭ pli da subtenataj lokaĵoj ekzistas, falmenuo por ŝanĝi la lingvon estas instalata. Ĝi malfermiĝas kaj fermiĝas per elemento `<details>`, kaj rektaj ligiloj al ĉiu lingvo estas listigitaj.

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
1. La nuna lokaĵa nomo estas montrata en `summary`.
2. Ĉiu menua ero serĉas la URL-on de la koncerna lokaĵo el `links` kaj faras ĝin ligilo. Lokaĵoj sen URL ne estas montrataj.
3. `aria-current="true"` estas aldonata al la nuna lokaĵo.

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

### Lingvoŝanĝa skripto
La konduton prizorgas `setupLanguageSwitch()` en la [[Lingvoŝanĝa skripto]]. Klako de lingva ligilo konservas la elektitan lokaĵon en localStorage, kaj klako ekster la menuo aŭ premado de la klavo Escape fermas la menuon (ĉe Escape, fokuso revenas al `summary`). La navigado mem estas ordinara ligila navigado.


Kun JavaScript malŝaltita, poŝtelefone la serĉformularo kaj kaplinia navigado povas esti malfermataj kaj fermataj kiel panelo rekte sub la kaplinio per markobutona etikedo (serĉo mem navigas al la serĉpaĝo per formulara sendo). La subpanelo (enhavtabelo) same povas esti malfermata per markobutono. Kun JS ŝaltita, la etikedoj estas kaŝitaj kaj la kutima butona konduto restas.
