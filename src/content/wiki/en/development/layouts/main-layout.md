---
title: Main layout
description: Development notes on the main layout.
order: 1
aliases: [MainLayout.astro, MainLayout]
tags: [Layout]
date: 2026-10-20
updated: 2026-12-25
stableId: c8b8535a-084c-4978-bddf-3141ca6e02de
---
`@layouts/MainLayout.astro` is the file that describes the overall structure of the layout. It mainly describes the `<head>` part, and the elements of the `<body>` part are split out into individual layout components.

## Frontmatter

### Imports
The necessary functions and components are loaded.
```ts
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
import { getBaseUrl, getLocaleBaseUrl, getWikiBaseUrl, getCurrentPath, removeTrailingSlash } from '@lib/path';
```
Variables and functions defined in other files.

```ts
import Header from '@layouts/Header.astro';
import Sidebar from '@layouts/Sidebar.astro';
import MainContent from '@layouts/MainContent.astro';
import Footer from '@layouts/Footer.astro';
import Toc from '@layouts/Toc.astro';
import Minigraph from '@layouts/Minigraph.astro';
```
Layout components.

```ts
import '@styles/fontawesome-subset.css';
```
The Font Awesome subset CSS. It contains only the 34 kinds of icons in use and the utilities (`fa-fw` / `fa-spin`). Generation is done with `scripts/subset-fontawesome.py`. After adding an icon or utility, run the following at the repository root and replace the generated files (`src/styles/fontawesome-subset.css` and the woff2 files in `src/assets/fonts/`).
```sh
python3 scripts/subset-fontawesome.py . .
```

```ts
import '@styles/theme.css';
import '@styles/base.css';
import '@styles/layout.css';
import '@styles/header.css';
import '@styles/sidebar.css';
import '@styles/main-content.css';
import '@styles/toc.css';
import '@styles/minigraph.css';
import '@styles/footer.css';
import '@styles/custom.css';
```
CSS split by role.

### Props
The definition of the specification of the data available in `MainLayout`.
```ts
interface Props {
    title: string;
    description?: string;
    locale?: Locale;
    alternateLinks?: { locale: Locale; href: string }[];
    type: 'home' | 'wiki' | 'talk' | 'category' | 'tag' | 'list' | 'other';
    isFallback?: boolean;
    fallbackLocale?: Locale;
    switchLinks?: { locale: Locale; href: string }[];
    canonicalHref?: string;
    tags?: string[];
    date?: Date;
    updated?: Date;
    id?: string;
    isSubpage?: boolean;
    headings?: { depth: number; slug: string; text: string }[];
    showSubpanel?: boolean;
    noindex?: boolean;
    stableId?: string;
}
```
- `title`: Page title (required)
- `description`: Page description (optional)
- `locale`: Locale (optional)
- `alternateLinks`: Links to other-language versions of the page (optional, sets of locale and link)
- `type`: Page type (7 kinds: `home`, `wiki`, `talk`, `category`, `tag`, `list`, `other`)
- `isFallback`: Whether it is displayed in an alternative language
- `fallbackLocale`: The locale of the actual page content
- `switchLinks`: Links for language switching (optional, sets of locale and link)
- `canonicalHref`: Canonical URL
- `tags`: Tags
- `date`: Publication date
- `updated`: Updated date
- `id`: Page ID
- `isSubpage`: Whether it is a subpage
- `headings` Heading information
- `showSubpanel`: Whether to display the subpanel
- `noindex`: Whether to keep search engines from indexing it
- `stableId`: The immutable page ID from the frontmatter (passed to [[Main content]] and used for the talk link and comment association)

### Astro.props
The necessary information is taken out of `Astro.props`. Default values are set here.
```ts
const {
    title,
    description,
    locale = defaultLocale,
    alternateLinks = [],
    type,
    isFallback = false,
    fallbackLocale,
    switchLinks,
    canonicalHref,
    tags = [],
    date,
    updated,
    id,
    isSubpage = false,
    headings = [],
    showSubpanel = true,
    noindex = false,
} = Astro.props;
```

### URL generation
First, the various base URLs are generated.
```ts
const baseUrl = getBaseUrl();
const localeBaseUrl = getLocaleBaseUrl(locale);
const wikiBaseUrl = getWikiBaseUrl(locale);
```
- `baseUrl`: Base URL
- `localeBaseUrl`: Base URL with locale
- `wikiBaseUrl`: Base URL for wiki pages

Next, the path of the current page is obtained.
```ts
const currentPath = getCurrentPath(Astro.url);
```

#### canonicalUrl
The canonical URL of the page.
```ts
const canonicalUrl = new URL(canonicalHref ?? currentPath, Astro.url).href;
```
If `canonicalHref` is specified it is used, otherwise `currentPath` is used, to generate an absolute URL.

#### Slug for OGP
Generates the URL used for OGP.

##### ogSlug
The slug of the OGP image.
```ts
const ogSlug = type === 'wiki' && currentPath.startsWith(wikiBaseUrl)
    ? removeTrailingSlash(`${currentPath.slice(localeBaseUrl.length)}`)
    : type === 'talk' && currentPath.startsWith(`${localeBaseUrl}talk/`)
        ? removeTrailingSlash(`wiki/${currentPath.slice(`${localeBaseUrl}talk/`.length)}`)
        : 'index';
```
For a wiki page its slug is used, for a talk page the same OGP image as the corresponding wiki page (`wiki/<slug>`) is used, and for other pages `index` is used.

##### ogImageUrl
```ts
const ogImageUrl = new URL(`${localeBaseUrl}og/${ogSlug}.png`, Astro.url).href;
```
The absolute URL of the OGP image. It is generated by combining `localeBaseUrl` and `ogSlug`.

#### defaultAlternateLink
Searches among the links to other-language versions for the one in the default locale.
```ts
const defaultAlternateLink = alternateLinks.find(link => link.locale === defaultLocale);
```

### Title and description
#### siteTitle
The site title.
```ts
const siteTitle = t('site.title', locale);
```

#### siteDescription
The site description.
```ts
const siteDescription = t('site.description', locale);
```

#### pageTitle
The page title. `siteTitle` is also included.
```ts
const pageTitle = `${title} | ${siteTitle}`;
```

#### pageDescription
The page description. If unset, `siteDescription` is used.
```ts
const pageDescription = description ?? siteDescription;
```

### Display determination
#### hasToc
Determines whether to display the table of contents.
```ts
const hasToc = headings.some((h) => h.depth >= 2 && h.depth <= 4);
```
Displayed if a heading is `h2`, `h3`, or `h4`.

#### graphPageId
The target page ID of the mini graph.
```ts
const graphPageId = type === 'wiki' ? id : undefined;
```
The page ID is set only for wiki pages. It is used for the display determination of the [[Mini graph]] and for obtaining the neighborhood graph.

#### hasSubpanel
Determines whether to display the subpanel.
```ts
const hasSubpanel = showSubpanel && (hasToc || graphPageId !== undefined);
```
Displayed when `showSubpanel` is `true` and there is a table of contents or it is a wiki page.

## HTML head
Sets the page meta information.
```astro
<!DOCTYPE html>
<html lang={locale} data-lang={locale}>
```
Declares HTML5 and specifies the page language. The language is also added to the HTML as a data attribute with `data-lang`.

### Meta information
Sets the basic meta information.
```astro
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
```
- `charset`: Sets the character encoding to UTF-8.
- `viewport`: Fits the display area to the screen width, sets the initial zoom factor to 1.0, and declares safe-area support.
- `color-scheme`: Declares support for light and dark themes.

### Title and description
```astro
<title>{pageTitle}</title>
<meta name="description" content={pageDescription} />
```
- `title`: The title shown in the browser tab and search results
- `description`: The page description shown in search results and the like

### Generator
Information about the software used to generate the site.
```astro
<meta name="generator" content="snsn-wiki" />
```

### Favicon
```astro
<link rel="icon" href={new URL(`${baseUrl}favicon.ico`, Astro.url).href} sizes="48x48" />
<link rel="icon" href={new URL(`${baseUrl}favicon.svg`, Astro.url).href} type="image/svg+xml" />
```
Two kinds, `ico` format and `svg` format, are prepared. The `svg` format is displayed preferentially, and in environments where the `svg` format cannot be used, the `ico` format is displayed.

### Sitemap
Describes the sitemap URL.
```astro
<link rel="sitemap" href={new URL(`${baseUrl}sitemap-index.xml`, Astro.url).href} />
```

### Canonical URL
Describes the canonical URL of the page.
```astro
<link rel="canonical" href={canonicalUrl} />
```

### Links to other-language versions
When other-language versions of the page exist, their links are indicated.

```astro
{defaultAlternateLink && (
    <link
        rel="alternate"
        href={new URL(defaultAlternateLink.href, Astro.url).href}
        hreflang="x-default"
    />
)}
```
When it exists in the default locale, it is made the standard page and indicated with `hreflang="x-default"`.

```astro
{alternateLinks.map(link => (
    <link
        rel="alternate"
        href={new URL(link.href, Astro.url).href}
        hreflang={link.locale}
    />
))}
```
An array of `link` elements is generated from the other-language versions of the page.

### noindex
Controls search engine indexing.
```astro
{noindex && <meta name="robots" content="noindex" />}
```
When `noindex` is `true`, it is not indexed.

### OGP
Sets the information displayed in OGP.
```astro
<meta property="og:title" content={title} />
<meta property="og:description" content={pageDescription} />
<meta property="og:url" content={canonicalUrl} />
<meta property="og:type" content={type === 'wiki' ? 'article' : 'website'} />
<meta property="og:site_name" content={siteTitle} />
<meta property="og:locale" content={t('og.locale', ogLocale)} />
```
- `og:title`: Page title
- `og:description`: Page description
- `og:url`: Page URL
- `og:type` Page type (`article` for a wiki page, `website` for other pages)
- `og:site_name`: Site name
- `og:locale`: Body language (in a fallback display, the fallback source locale)

#### OGP multilingual support
```astro
{alternateLinks.filter((l) => l.locale !== ogLocale).map((l) => (
    <meta property="og:locale:alternate" content={t('og.locale', l.locale)} />
))}
```
Links to pages in other languages are extracted and each language is output as meta information.

#### OGP wiki page information
Only for wiki pages, the information set on the page is output.

```astro
{type === 'wiki' && date && (
    <meta property="article:published_time" content={date.toISOString()} />
)}
```
The publication date/time of the page.

```astro
{type === 'wiki' && updated && (
    <meta property="article:modified_time" content={updated.toISOString()} />
)}
```
The updated date/time of the page.

```astro
{type === 'wiki' && tags.map((tag) => (
    <meta property="article:tag" content={tag} />
))}
```
Tag information attached to the page.

#### OGP image
Settings for the image displayed when the page is shared.
```astro
<meta property="og:image" content={ogImageUrl} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content={ogImageAlt} />
<meta property="og:image:type" content="image/png" />
```
- `og:image`: The image URL.
- `og:image:width`: The image width.
- `og:image:height`: The image height.
- `og:image:alt`: The alternative text of the image. The page title is set for wiki pages and the site name otherwise.
- `og:image:type`: The image format. The .png format is specified.

#### Twitter Card
Information displayed when shared on X (Twitter).
```astro
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={title} />
<meta name="twitter:description" content={pageDescription} />
<meta name="twitter:image" content={ogImageUrl} />
<meta name="twitter:image:alt" content={ogImageAlt} />
```

### Google Fonts
The URL for Google Fonts.
```astro
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Mono:wght@400;700&family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Sans+JP:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### Theme initialization script
The process that initializes the theme settings. It is processed inline.
```astro
<script is:inline>
    (function() {
        let savedTheme = null;
        try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
        if (savedTheme === 'light' || savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        }
    })();
</script>
```
1. Obtains the theme setting data saved in `theme` from localStorage. `try...catch` is used so that processing does not stop even in environments where localStorage cannot be used.
2. If `light` or `dark` is saved, it is set in `data-theme`.
3. If there is no saved theme, it checks whether dark mode is set in the OS or browser.
4. Sets the theme according to the user's setting in `data-theme`.

## HTML body
Places the layout components.

```astro
<body>
    <Header
        locale={locale}
        links={switchLinks ?? alternateLinks}
    />
    <div class={`layout${hasSubpanel ? '' : ' no-subpanel'}`}>
        <Sidebar
            locale={locale}
        />
        <MainContent
            title={title}
            locale={locale}
            type={type}
            tags={tags}
            date={date}
            updated={updated}
            id={id}
            isSubpage={isSubpage}
            isFallback={isFallback}
            fallbackLocale={fallbackLocale}
        >
            <slot />
        </MainContent>
        {hasSubpanel && (
            <>
                <aside class="subpanel" id="subpanel">
                    <Toc
                        locale={locale}
                        headings={headings}
                    />
                    {graphPageId !== undefined && (
                        <Minigraph
                            locale={locale}
                            pageId={graphPageId}
                        />
                    )}
                </aside>
                <button type="button" class="subpanel-drawer-button" id="subpanel-drawer-button"
                    aria-label={t('subpanel.open', locale)}
                    data-label-open={t('subpanel.open', locale)}
                    data-label-close={t('subpanel.close', locale)}
                    aria-controls="subpanel"
                    aria-expanded="false">
                    <i class="fas fa-list-ul" aria-hidden="true"></i>
                </button>
            </>
        )}
    </div>
    <Footer
        locale={locale}
    />
    <script>
        import '@scripts/main';
    </script>
</body>
```
