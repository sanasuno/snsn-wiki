---
title: About snsn-wiki
description: An explanation of snsn-wiki.
order: 0
tags: [snsn-wiki]
date: 2026-08-16
updated: 2026-12-26
stableId: d4ec00e0-8e0f-4fbe-b534-85e1f4b992d2
---
## Purpose
This project is a documentation site built around the concept of "a MediaWiki customized for a personal site, writable in Markdown and output as static files."

I had experience editing various wiki sites, and among them I rate MediaWiki highly for its extensibility and freedom.
However, running MediaWiki requires preparing a server and other cumbersome setup, so I set out to build a documentation site that can run as a static site.

I also considered Docusaurus and Astro Starlight, but was not satisfied with their freedom, so I decided to build my own on top of Astro.

## Main features
- Wiki pages ([[Wiki page]]) written in Markdown (`.md` only; MDX code execution is not allowed). Frontmatter manages the title, order, aliases, tags, drafts, and so on ([[Collection loader]]).
- Wikilink syntax `[[Page name]]` ([[wikilink.ts]]). Links are resolved from filenames, titles, and aliases, and links to pages that do not exist are colored differently.
- Multilingual support (ja / en / eo). Locales without an article show a fallback, and canonical and hreflang are output correctly.
- Listing pages for categories ([[Category]]), derived from the placement path, and tags ([[Tag page]]).
- A graph view of wikilink relationships ([[Graph page]]) and a neighborhood graph shown in each page's subpanel ([[Mini graph]]).
- Full-text search ([[Search page]]). The client reads a build-time index JSON and can search body text and even the contents of code blocks.
- Syntax highlighting for code blocks (dual light/dark themes), plus language-name display and a copy button ([[Code blocks]]).
- Click-to-enlarge images in articles (lightbox, with previous/next navigation and keyboard support; [[Lightbox script]]).
- Article syntax ([[Infobox]], [[Key display]], [[Controller buttons]], [[Article inclusion]], [[Keyword coloring]], [[Tabs]], [[Column layout]]). Data is loaded from JSON in `src/data/` ([[Data JSON loading]]). For user-facing usage, see the [[User guide]].
- Tag filtering and sorting on the page list ([[Page list]]).
- Automatic OGP image generation ([[OGP images]]), a sitemap, and robots.txt.
- Light/dark themes and a responsive layout (dimensions managed with [[PostCSS]] tokens).
- A sanitizer ([[Sanitizer]]) that filters raw HTML in the body through an allowlist, plus CI content checks, prevent stored XSS.
- Comments (optional, off by default; [[Comments library]]). With GitHub you can use giscus; otherwise you can choose your own embed (custom) or disable them. Matching is done with the immutable frontmatter ID `stableId`.
- Talk pages (editing discussion; [[Talk pages]]). Discussion for each article is kept as Markdown in the repository, independent of the hosting provider or forge. Visibility can be toggled with `talkPage` in `site.config.ts`.
- Hosting-independent static output. Guides and templates for Cloudflare / GitHub Pages / Netlify / Vercel / Azure, and an authentication path for browser editing with Sveltia CMS, are included (in the repository's `docs/hosting/`).
- Runs on static output alone. Server-side processing happens only at build time.

## Development documentation
File-by-file development notes are kept under this category. For the overall picture, see [[Route list]] and [[CI and deployment]].
