---
title: astro.config.ts
description: Development notes on astro.config.ts.
order: 3
aliases: [astro.config.ts]
tags: [Development, Configuration]
date: 2026-10-20
updated: 2026-12-25
stableId: 6c0b040f-063d-497b-9b1d-f888acffa7c0
---
`astro.config.ts` manages the site settings. Because it is a very important file, the parts users edit are separated into other files.
- [[site.config.ts]]: the file that manages the site's basic settings
- [[i18n.config.ts]]: the file that manages internationalization settings

## Imports
Import the features to use.
```ts
import { defineConfig } from 'astro/config';
import type { HookParameters } from 'astro';

import { siteConfig } from './src/site.config';
import { validateCommentsConfig } from './src/lib/comments';
import { translations, defaultLocale } from './src/i18n/i18n.config';

import { remarkWikiLinks } from './src/lib/wikilink';
import { sanitizeRawHtml } from './src/lib/sanitize';
import { codeBlockHeader } from './src/lib/code-block';
import { remarkDirectives } from './src/lib/directives';
import { buildCache, resetCache } from './src/lib/slug';

import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
```
- Aliases cannot be used in `astro.config.ts` or the files imported here. Relative paths must be used.
- The comments settings are validated immediately after loading with `validateCommentsConfig(siteConfig.comments)` ([[Comments library]]), so missing required giscus values and the like cause a build error without waiting for page generation.

## site
The variable that determines the site's origin.
```ts
const rawUrl = process.env.SITE_URL || siteConfig.url;
let site: string;
try {
    site = new URL(rawUrl).toString().replace(/\/+$/, '');
} catch (error) {
    throw new Error(
        '[site.config] url is invalid',
        { cause: error }
    );
}
```
1. Get the raw URL before normalization as `rawUrl`. If the environment variable `SITE_URL` is set, use that; if not, use <code>[[site.config.ts#url|siteConfig.url]]</code>.
2. Verify whether `rawUrl` is in a valid URL format by converting it to a URL with `new URL()`.
3. Convert the URL back to string form and remove all trailing `/`.
4. If an error occurs, stop the build and throw the error.

```ts
if (new URL(site).hostname === 'example.com' && process.argv.includes('build')) {
    console.warn('[site.config] url is still "example.com". canonical / OGP / sitemap will be wrong.');
}
```
If the hostname is still `example.com` at build time, a warning is shown (the build itself does not stop).

## base
The variable that determines the site's base path. This is the path when the site is placed under a specific directory rather than directly under the domain.
```ts
const rawBase = process.env.BASE_PATH || siteConfig.basePath
if (!rawBase.startsWith('/')) {
    throw new Error(
        '[site.config] basePath must start with "/"'
    );
}
const base = rawBase.replace(/\/+$/, '') || '/';
```
1. Get the raw base path before normalization as `rawBase`. If the environment variable `BASE_PATH` is set, use that; if not, use <code>[[site.config.ts#basePath|siteConfig.basePath]]</code>.
2. Check whether `rawBase` starts with `/`. If it does not start with `/`, throw an error.
3. Remove all trailing `/` from `rawBase` and assign it to `base`. If the result is an empty string, assign `/`.

## locales
An array of the available locales.
```ts
const locales = Object.keys(translations);
```
It extracts the keys of the <code>[[i18n.config.ts#translations|translations]]</code> object.

## relativePath
A function that converts a page path into a path relative to the base path. Used to judge which pages the sitemap targets.
```ts
const relativePath = (page: string) => {
    const pathname = new URL(page).pathname;
    const prefix = base === '/' ? '/' : `${base}/`;
    if (!pathname.startsWith(prefix) && pathname !== base) {
        throw new Error(`Page is outside base path: ${page}`);
    }
    return pathname
        .slice(base === '/' ? 1 : base.length + 1)
        .replace(/^\/|\/$/g, '');
};
```
1. Get the pathname from the URL with `new URL().pathname`.
2. Create a `prefix` to judge whether the page is within the base path.
3. Check whether the target page is within the base path. If it is outside, throw an error.
4. Remove the base path portion from the pathname and strip leading and trailing `/` to get the relative path.

## wikiLinkReload
Settings for invalidating modules that include WikiLink resolution results when a wiki page changes in the development environment.
```ts
const wikiLinkReload = {
    name: 'wikilink-reload',
    hooks: {
        'astro:server:setup': ({ server, refreshContent }: HookParameters<'astro:server:setup'>) => {
            const onChange = async (file: string) => {
                if (!/src[\\/]content[\\/]wiki[\\/].+\.md$/.test(file)) return;
                resetCache();
                await refreshContent?.({ loaders: ['glob-loader'] });
                for (const env of Object.values(server.environments)) env.moduleGraph.invalidateAll();
                server.ws.send({ type: 'full-reload' });
            };
            server.watcher.on('add', onChange).on('change', onChange).on('unlink', onChange);
        },
    },
};
```
1. Use the `astro:server:setup` hook to register event listeners when the server is set up.
2. The `onChange` function runs when a wiki file is added, changed, or deleted.
3. Processing runs only when the file path is a `.md` file under the `src/content/wiki/` directory.
4. Call <code>[[slug.ts#resetCache|resetCache()]]</code> to reset the cache, and reload the content collection with `refreshContent` (the body is re-rendered due to the link index digest change; [[Collection loader]]).
5. Invalidate the module graph of each environment in `server.environments`.
6. Call `server.ws.send({ type: 'full-reload' })` to reload the browser.
7. Use `server.watcher.on()` to listen for file addition, change, and deletion events.

## defineConfig
Defines the settings passed to Astro.

### site
Specifies the site's absolute URL.
```ts
site,
```

### base
Specifies the site's public directory.
```ts
base,
```

### trailingSlash
The setting for whether to append `/` to the end of URLs.
```ts
trailingSlash: 'always',
```
- Specifying `always` appends `/` to the end of every page's URL.

### markdown
Settings for how Markdown is parsed and converted.

#### processor
Settings for the processor that handles Markdown.
```ts
processor: satteri({
    mdastPlugins: [
        remarkWikiLinks({ base }),
        remarkDirectives({ base }),
    ],
    hastPlugins: [
        ...sanitizeRawHtml(),
        // コードブロックの言語名＋コピーボタン（button を落とす
        // サニタイザの後段に置く）
        codeBlockHeader(),
    ],
    features: {
        rawHtml: true,
        directive: true,
    },
}),
```
The processor is `satteri`, with [[wikilink.ts#remarkwikilinks|remarkWikiLinks]] and `remarkDirectives` from [[Infobox]] for the article `:::infobox` syntax as mdast plugins, and `sanitizeRawHtml()` from the [[Sanitizer]] and `codeBlockHeader()` from [[Code blocks]], which adds the language name and copy button to code blocks, as hast plugins. `codeBlockHeader()` is placed after the sanitizer, which drops `button`. `features.rawHtml: true` is needed to turn raw HTML into elements, and `features.directive: true` for the Infobox syntax.

#### shikiConfig
Settings for syntax highlighting of code blocks.
```ts
shikiConfig: {
    themes: { light: 'github-light', dark: 'github-dark' },
},
```
- Light mode uses `github-light` and dark mode uses `github-dark`.

### i18n
Settings for the internationalization feature.

#### locales
An array of supported locales.
```ts
locales,
```

#### defaultLocale
The default locale. It is defined in [[i18n.config.ts#defaultLocale|i18n.config.ts]].

```ts
defaultLocale,
```

#### prefixDefaultLocale
The setting for how the default locale's language code is handled in URLs.
```ts
routing: {
    prefixDefaultLocale: true
}
```
- Specifying `true` adds a language code such as `/ja/` even to default-locale URLs.

### integrations
Configures integrations.

Content is plain Markdown (`.md`) only, and the MDX integration is not installed. Raw HTML in the body is filtered through an allowlist by the hast plugin in `markdown.processor` (`src/lib/sanitize.ts`), preventing stored XSS.

#### wikiLinkReload
The integration for invalidating modules that include WikiLink resolution results when a wiki page changes in the development environment.

#### sitemap
The integration for using a sitemap.

##### filter
A function that selects which pages to register in the sitemap.
```ts
filter: (page) => {
    const path = relativePath(page);
    if (/^[^/]+\/(404|search)$/.test(path) || path === '') return false;
    if (/^[^/]+\/talk(\/|$)/.test(path)) return false;
    let slugs: Set<string> | undefined;
    const getSlugs = () => (slugs ??= buildCache().slugs);
    const m = path.match(/^([^/]+)\/wiki(?:\/(.*))?$/);
    if (m) {
        return getSlugs().has(`${m[1]}/${decodeURIComponent(m[2] ?? '')}`);
    }
    return true;
},
```
1. Get the page's relative path.
2. Exclude 404 pages, search pages, the site root (`/`), and talk pages (`noindex` editing discussion). Each locale's top page is not excluded.
3. Create a cache of the slug list.
4. If the page is a wiki page, check that the slug exists before adding it to the sitemap.
5. Non-wiki pages are included in the sitemap except those excluded in step 2.

##### i18n
Multilingual information settings for the sitemap.
```ts
i18n: {
    defaultLocale,
    locales: Object.fromEntries(locales.map(locale => [locale, locale]))
}
```
- `defaultLocale`: specifies the default locale.
- `locales`: specifies the correspondence between locales.
