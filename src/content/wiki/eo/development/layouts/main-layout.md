---
title: Ĉefa aranĝo
description: Disvolvigaj notoj pri la ĉefa aranĝo.
order: 1
aliases: [MainLayout.astro, MainLayout]
tags: [Aranĝo]
date: 2026-10-20
updated: 2026-12-25
stableId: c8b8535a-084c-4978-bddf-3141ca6e02de
---
`@layouts/MainLayout.astro` estas la dosiero, kiu priskribas la ĝeneralan strukturon de la aranĝo. Ĝi ĉefe priskribas la parton `<head>`, kaj la elementoj de la parto `<body>` estas apartigataj en unuopajn aranĝajn komponantojn.

## Frontmatter

### Importoj
La necesaj funkcioj kaj komponantoj estas ŝargataj.
```ts
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
import { getBaseUrl, getLocaleBaseUrl, getWikiBaseUrl, getCurrentPath, removeTrailingSlash } from '@lib/path';
```
Variabloj kaj funkcioj difinitaj en aliaj dosieroj.

```ts
import Header from '@layouts/Header.astro';
import Sidebar from '@layouts/Sidebar.astro';
import MainContent from '@layouts/MainContent.astro';
import Footer from '@layouts/Footer.astro';
import Toc from '@layouts/Toc.astro';
import Minigraph from '@layouts/Minigraph.astro';
```
Aranĝaj komponantoj.

```ts
import '@styles/fontawesome-subset.css';
```
La subara CSS de Font Awesome. Ĝi enhavas nur la 34 specojn de piktogramoj en uzo kaj la utilaĵojn (`fa-fw` / `fa-spin`). Generado estas farata per `scripts/subset-fontawesome.py`. Post aldono de piktogramo aŭ utilaĵo, rulu la jenon ĉe la deponeja radiko kaj anstataŭigu la generitajn dosierojn (`src/styles/fontawesome-subset.css` kaj la woff2-dosierojn en `src/assets/fonts/`).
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
CSS dividita laŭ rolo.

### Props
La difino de la specifo de la datumoj haveblaj en `MainLayout`.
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
- `title`: Paĝa titolo (deviga)
- `description`: Paĝa priskribo (laŭvola)
- `locale`: Lokaĵo (laŭvola)
- `alternateLinks`: Ligiloj al alilingvaj versioj de la paĝo (laŭvola, aroj de lokaĵo kaj ligilo)
- `type`: Paĝotipo (7 specoj: `home`, `wiki`, `talk`, `category`, `tag`, `list`, `other`)
- `isFallback`: Ĉu ĝi estas montrata en alternativa lingvo
- `fallbackLocale`: La lokaĵo de la efektiva paĝa enhavo
- `switchLinks`: Ligiloj por lingvoŝanĝado (laŭvola, aroj de lokaĵo kaj ligilo)
- `canonicalHref`: Kanona URL
- `tags`: Etikedoj
- `date`: Eldondato
- `updated`: Ĝisdatiga dato
- `id`: Paĝa ID
- `isSubpage`: Ĉu temas pri subpaĝo
- `headings` Rubrikaj informoj
- `showSubpanel`: Ĉu montri la subpanelon
- `noindex`: Ĉu malhelpi, ke serĉiloj indeksu ĝin
- `stableId`: La neŝanĝebla paĝa ID el la frontmatter (transdonata al [[Ĉefa enhavo]] kaj uzata por la diskutligilo kaj komenta asocio)

### Astro.props
La necesaj informoj estas elprenataj el `Astro.props`. Defaŭltaj valoroj estas metataj ĉi tie.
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

### URL-generado
Unue, la diversaj bazaj URL-oj estas generataj.
```ts
const baseUrl = getBaseUrl();
const localeBaseUrl = getLocaleBaseUrl(locale);
const wikiBaseUrl = getWikiBaseUrl(locale);
```
- `baseUrl`: Baza URL
- `localeBaseUrl`: Baza URL kun lokaĵo
- `wikiBaseUrl`: Baza URL por vikipaĝoj

Sekve, la vojo de la nuna paĝo estas akirata.
```ts
const currentPath = getCurrentPath(Astro.url);
```

#### canonicalUrl
La kanona URL de la paĝo.
```ts
const canonicalUrl = new URL(canonicalHref ?? currentPath, Astro.url).href;
```
Se `canonicalHref` estas specifita, ĝi estas uzata, alie `currentPath` estas uzata, por generi absolutan URL-on.

#### Slug por OGP
Generas la URL-on uzatan por OGP.

##### ogSlug
La slug de la OGP-bildo.
```ts
const ogSlug = type === 'wiki' && currentPath.startsWith(wikiBaseUrl)
    ? removeTrailingSlash(`${currentPath.slice(localeBaseUrl.length)}`)
    : type === 'talk' && currentPath.startsWith(`${localeBaseUrl}talk/`)
        ? removeTrailingSlash(`wiki/${currentPath.slice(`${localeBaseUrl}talk/`.length)}`)
        : 'index';
```
Ĉe vikipaĝo ĝia slug estas uzata, ĉe diskutpaĝo la sama OGP-bildo kiel la koncerna vikipaĝo (`wiki/<slug>`) estas uzata, kaj ĉe aliaj paĝoj `index` estas uzata.

##### ogImageUrl
```ts
const ogImageUrl = new URL(`${localeBaseUrl}og/${ogSlug}.png`, Astro.url).href;
```
La absoluta URL de la OGP-bildo. Ĝi estas generata per kombinado de `localeBaseUrl` kaj `ogSlug`.

#### defaultAlternateLink
Serĉas inter la ligiloj al alilingvaj versioj tiun en la defaŭlta lokaĵo.
```ts
const defaultAlternateLink = alternateLinks.find(link => link.locale === defaultLocale);
```

### Titolo kaj priskribo
#### siteTitle
La reteja titolo.
```ts
const siteTitle = t('site.title', locale);
```

#### siteDescription
La reteja priskribo.
```ts
const siteDescription = t('site.description', locale);
```

#### pageTitle
La paĝa titolo. `siteTitle` estas ankaŭ inkluzivata.
```ts
const pageTitle = `${title} | ${siteTitle}`;
```

#### pageDescription
La paĝa priskribo. Se nemetita, `siteDescription` estas uzata.
```ts
const pageDescription = description ?? siteDescription;
```

### Montra determinado
#### hasToc
Determinas, ĉu montri la enhavtabelon.
```ts
const hasToc = headings.some((h) => h.depth >= 2 && h.depth <= 4);
```
Montrata, se rubriko estas `h2`, `h3` aŭ `h4`.

#### graphPageId
La cela paĝa ID de la mini-grafiko.
```ts
const graphPageId = type === 'wiki' ? id : undefined;
```
La paĝa ID estas metata nur ĉe vikipaĝoj. Ĝi estas uzata por la montra determinado de la [[Mini-grafiko]] kaj por akiri la najbaran grafikon.

#### hasSubpanel
Determinas, ĉu montri la subpanelon.
```ts
const hasSubpanel = showSubpanel && (hasToc || graphPageId !== undefined);
```
Montrata, kiam `showSubpanel` estas `true` kaj enhavtabelo ekzistas aŭ temas pri vikipaĝo.

## HTML head
Metas la paĝajn metainformojn.
```astro
<!DOCTYPE html>
<html lang={locale} data-lang={locale}>
```
Deklaras HTML5 kaj specifas la paĝan lingvon. La lingvo estas ankaŭ aldonata al la HTML kiel datuma atributo per `data-lang`.

### Metainformoj
Metas la bazajn metainformojn.
```astro
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
```
- `charset`: Metas la signokodadon al UTF-8.
- `viewport`: Ĝustigas la montrareon al la ekranlarĝo, metas la komencan zomfaktoron al 1.0, kaj deklaras subtenon por sekura areo.
- `color-scheme`: Deklaras subtenon por helaj kaj malhelaj temoj.

### Titolo kaj priskribo
```astro
<title>{pageTitle}</title>
<meta name="description" content={pageDescription} />
```
- `title`: La titolo montrata en la retumila langeto kaj serĉrezultoj
- `description`: La paĝa priskribo montrata en serĉrezultoj kaj simile

### Generilo
Informoj pri la programaro uzita por generi la retejon.
```astro
<meta name="generator" content="snsn-wiki" />
```

### Favicon
```astro
<link rel="icon" href={new URL(`${baseUrl}favicon.ico`, Astro.url).href} sizes="48x48" />
<link rel="icon" href={new URL(`${baseUrl}favicon.svg`, Astro.url).href} type="image/svg+xml" />
```
Du specoj, formato `ico` kaj formato `svg`, estas preparitaj. La formato `svg` estas montrata prefere, kaj en medioj, kie la formato `svg` ne povas esti uzata, la formato `ico` estas montrata.

### Retejmapo
Priskribas la URL-on de la retejmapo.
```astro
<link rel="sitemap" href={new URL(`${baseUrl}sitemap-index.xml`, Astro.url).href} />
```

### Kanona URL
Priskribas la kanonan URL-on de la paĝo.
```astro
<link rel="canonical" href={canonicalUrl} />
```

### Ligiloj al alilingvaj versioj
Kiam alilingvaj versioj de la paĝo ekzistas, iliaj ligiloj estas indikataj.

```astro
{defaultAlternateLink && (
    <link
        rel="alternate"
        href={new URL(defaultAlternateLink.href, Astro.url).href}
        hreflang="x-default"
    />
)}
```
Kiam ĝi ekzistas en la defaŭlta lokaĵo, ĝi estas farata la norma paĝo kaj indikata per `hreflang="x-default"`.

```astro
{alternateLinks.map(link => (
    <link
        rel="alternate"
        href={new URL(link.href, Astro.url).href}
        hreflang={link.locale}
    />
))}
```
Aro de elementoj `link` estas generata el la alilingvaj versioj de la paĝo.

### noindex
Regas indeksadon fare de serĉiloj.
```astro
{noindex && <meta name="robots" content="noindex" />}
```
Kiam `noindex` estas `true`, ĝi ne estas indeksata.

### OGP
Metas la informojn montratajn en OGP.
```astro
<meta property="og:title" content={title} />
<meta property="og:description" content={pageDescription} />
<meta property="og:url" content={canonicalUrl} />
<meta property="og:type" content={type === 'wiki' ? 'article' : 'website'} />
<meta property="og:site_name" content={siteTitle} />
<meta property="og:locale" content={t('og.locale', ogLocale)} />
```
- `og:title`: Paĝa titolo
- `og:description`: Paĝa priskribo
- `og:url`: Paĝa URL
- `og:type` Paĝotipo (`article` ĉe vikipaĝo, `website` ĉe aliaj paĝoj)
- `og:site_name`: Reteja nomo
- `og:locale`: Lingvo de ĉefa teksto (ĉe rezerva montro, la rezerva fonta lokaĵo)

#### Plurlingva subteno de OGP
```astro
{alternateLinks.filter((l) => l.locale !== ogLocale).map((l) => (
    <meta property="og:locale:alternate" content={t('og.locale', l.locale)} />
))}
```
Ligiloj al paĝoj en aliaj lingvoj estas elprenataj kaj ĉiu lingvo estas eligata kiel metainformo.

#### OGP-informoj pri vikipaĝo
Nur ĉe vikipaĝoj, la informoj metitaj ĉe la paĝo estas eligataj.

```astro
{type === 'wiki' && date && (
    <meta property="article:published_time" content={date.toISOString()} />
)}
```
La eldondato/horo de la paĝo.

```astro
{type === 'wiki' && updated && (
    <meta property="article:modified_time" content={updated.toISOString()} />
)}
```
La ĝisdatiga dato/horo de la paĝo.

```astro
{type === 'wiki' && tags.map((tag) => (
    <meta property="article:tag" content={tag} />
))}
```
Etikedaj informoj almetitaj al la paĝo.

#### OGP-bildo
Agordoj por la bildo montrata, kiam la paĝo estas dividata.
```astro
<meta property="og:image" content={ogImageUrl} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content={ogImageAlt} />
<meta property="og:image:type" content="image/png" />
```
- `og:image`: La bilda URL.
- `og:image:width`: La bilda larĝo.
- `og:image:height`: La bilda alto.
- `og:image:alt`: La alternativa teksto de la bildo. La paĝa titolo estas metata ĉe vikipaĝoj kaj la reteja nomo alie.
- `og:image:type`: La bilda formato. La formato .png estas specifita.

#### Twitter Card
Informoj montrataj, kiam dividata ĉe X (Twitter).
```astro
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={title} />
<meta name="twitter:description" content={pageDescription} />
<meta name="twitter:image" content={ogImageUrl} />
<meta name="twitter:image:alt" content={ogImageAlt} />
```

### Google Fonts
La URL por Google Fonts.
```astro
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Mono:wght@400;700&family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Sans+JP:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### Tema pravaloriza skripto
La procezo, kiu pravalorizas la temajn agordojn. Ĝi estas prilaborata enlinie.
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
1. Akiras la temajn agordajn datumojn konservitajn en `theme` el localStorage. `try...catch` estas uzata, tiel ke prilaborado ne haltas eĉ en medioj, kie localStorage ne povas esti uzata.
2. Se `light` aŭ `dark` estas konservita, ĝi estas metata en `data-theme`.
3. Se neniu konservita temo ekzistas, ĝi kontrolas, ĉu malhela reĝimo estas metita en la OS aŭ retumilo.
4. Metas la temon laŭ la agordo de la uzanto en `data-theme`.

## HTML body
Metas la aranĝajn komponantojn.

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
