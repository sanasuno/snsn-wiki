---
title: Route list
description: Development notes on routing for the whole site.
order: 3
tags: [Routing]
date: 2026-12-07
updated: 2026-12-25
stableId: 75686708-9e40-401a-b520-78803cd26afa
---
This is the list of routes the site generates. All pages are generated with a locale prefix (the default locale also gets one, like `/ja/`).

## Page routes

| Route | File | Description |
|---|---|---|
| `/` | `src/pages/index.astro` | [[Redirect page]] (saved locale takes precedence) |
| `/<locale>/` | `src/pages/[locale]/index.astro` | Per-locale home (list of 10 recently updated pages. [[Home and 404]]) |
| `/<locale>/wiki/<slug>/` | `src/pages/[locale]/wiki/[...slug].astro` | [[Wiki page]] |
| `/<locale>/talk/<slug>/` | `src/pages/[locale]/talk/[...slug].astro` | [[Talk pages]] (editing discussion. Not generated if `siteConfig.talkPage` is `false`) |
| `/<locale>/pages/` | `src/pages/[locale]/pages.astro` | [[Page list]] (with tag filtering and sorting) |
| `/<locale>/category/<category>/` | `src/pages/[locale]/category/[...category].astro` | [[Category page]] |
| `/<locale>/tag/` | `src/pages/[locale]/tag/index.astro` | [[Tag page]] (list) |
| `/<locale>/tag/<tag>/` | `src/pages/[locale]/tag/[tag].astro` | [[Tag page]] (per tag) |
| `/<locale>/graph/` | `src/pages/[locale]/graph/index.astro` | [[Graph page]] |
| `/<locale>/search/` | `src/pages/[locale]/search.astro` | [[Search page]] (initial query with `?q=`, page selection with `?page=`) |
| `/404/` | `src/pages/404.astro` | Dispatch to the per-locale 404 |
| `/<locale>/404/` | `src/pages/[locale]/404.astro` | 404 page |

## Endpoints

| Route | File | Description |
|---|---|---|
| `/<locale>/og/<slug>.png` | `src/pages/[locale]/og/[...slug].png.ts` | [[OGP images]] |
| `/<locale>/api/graph.json` | `src/pages/[locale]/api/graph.json.ts` | [[Graph API]] (full) |
| `/<locale>/api/search.json` | `src/pages/[locale]/api/search.json.ts` | Search index ([[Search library]]) |
| `/<locale>/api/graph/<slug>.json` | `src/pages/[locale]/api/graph/[...slug].json.ts` | [[Graph API]] (neighborhood) |
| `/robots.txt` | `src/pages/robots.txt.ts` | robots.txt |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Sitemap |

## Routing rules
- URLs are unified with a trailing slash (`trailingSlash: 'always'`). File-format routes such as `.json` / `.png` do not get one.
- Wiki pages are generated for all locales. If there is no article in the target locale, a fallback is displayed ([[Wiki page]]).
- The category, tag, and graph pages are generated per locale with `getStaticPaths()`. Categories also generate intermediate levels, and tags generate only the tags that exist in that locale.
- The sitemap includes wiki pages that actually exist, and pages such as category, tag, graph, and page list pages. The search page, 404, the site root (`/`), talk pages (`noindex`), and fallback-displayed wiki pages are excluded ([[astro.config.ts]]).
- Use the functions in [[path.ts]] to generate URLs between pages. Do not assemble URLs by hand.
