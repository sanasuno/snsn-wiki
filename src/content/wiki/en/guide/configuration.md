---
title: Configuration
description: Site settings, sidebar, languages, and theme configuration.
order: 5
tags: [guide, configuration]
date: 2026-12-28
updated: 2026-12-28
stableId: e94c57e9-4b1a-4abb-af5e-09fc9d7d00af
---
## Site settings
Site-wide settings live in `src/site.config.ts`.

| Field | Description |
| :--- | :--- |
| `url` | Site origin (overridable by the `SITE_URL` environment variable) |
| `basePath` | Path for subpath hosting (overridable by `BASE_PATH`) |
| `startYear` | Site start year (footer) |
| `talkPage` | Whether talk pages are shown |
| `comments` | Comment feature (`none` / `giscus` / `custom`) |

## Sidebar
Sidebar sections are defined in `src/layouts/sidebar.nav.ts`. Category sections collect articles from file paths automatically, and unconfigured categories are added automatically (`autoAddUnknownCategories`). The recent-updates count is also set there.

## Languages
Locales are registered in `src/i18n/i18n.config.ts`. UI strings live in `src/i18n/<locale>.ts`, and site-specific strings (site name, category names) in `src/i18n/<locale>.custom.ts`. See [[Writing articles]] for article placement.

## Theme and layout
Colors are CSS variables in `src/styles/theme.css`, and dimensions are tokens in `src/layout.tokens.json`. Custom CSS goes in `src/styles/custom.css`.

## Header and footer
Header and footer links are defined in `src/layouts/header.nav.ts` / `footer.nav.ts`.

The sidebar section `icon` setting (a Font Awesome class) is shown in the heading. After adding an icon, regenerate the subset with `npm run subset:fontawesome`.
