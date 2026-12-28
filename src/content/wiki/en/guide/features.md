---
title: Features
description: Search, graph, talk pages, comments, and other features.
order: 4
tags: [guide, features]
date: 2026-12-28
updated: 2026-12-28
stableId: 691f0983-67f9-4e0f-a7ef-cf7aa427ca85
---
## Full-text search
The header search box and the search page (`/<locale>/search/`) search titles, aliases, tags, body text, and even code block contents. The search index is a static JSON generated at build time; no server is needed.

## Link graph
A graph page (`/<locale>/graph/`) shows wikilink relationships, and each article's subpanel shows a neighborhood graph (minigraph).

## Page list, categories, tags
The all-pages list (`/<locale>/pages/`) supports tag filtering and sorting. Category and tag list pages are generated automatically. Recently updated pages appear in the sidebar automatically.

## Talk pages
Each article can have editor discussion as Markdown in the repository. This is separate from reader comments and does not depend on the hosting provider or forge. Linkage uses `stableId`, so renaming an article file does not detach the discussion. Resolved topics are shown folded. Visibility is toggled by `talkPage` in `src/site.config.ts`.

## Comments (optional)
Reader comments are off by default. With GitHub, giscus connects by configuration alone; otherwise choose a custom embed or none. Configure via `comments` in `src/site.config.ts`.

## Code blocks and images
Code blocks get syntax highlighting (light/dark dual themes), language labels, and copy buttons. Images in articles enlarge on click, with prev/next and keyboard support.

## OGP and sitemap
An OGP image (1200×630 PNG) is generated per article, along with a sitemap and robots.txt. These URLs are wrong if `SITE_URL` is not set correctly, so check [[Setup]].

## Theme
Light/dark themes are supported and the reader's choice is saved. Colors can be adjusted via CSS variables in `src/styles/theme.css`.
