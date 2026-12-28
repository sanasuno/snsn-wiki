---
title: Writing articles
description: Frontmatter, wikilinks, categories, and tags.
order: 2
tags: [guide, articles]
date: 2026-12-28
updated: 2026-12-28
stableId: 136ba317-273b-4b2b-a1e1-171f9d19a303
---
Articles are Markdown (`.md`) files under `src/content/wiki/<locale>/`. MDX is not available (to avoid code execution at build time). Raw HTML in the body is filtered through an allowlist.

## Frontmatter
Article attributes go in the YAML frontmatter. Only `title` is required.

```yaml
---
title: Article title
description: A description (used in meta description and lists)
order: 1
aliases: [alias1, alias2]
tags: [tag1, tag2]
date: 2026-12-28
updated: 2026-12-28
draft: false
stableId: 00000000-0000-4000-8000-000000000000
---
```

| Field | Description |
| :--- | :--- |
| `title` | Article title (required) |
| `description` | Description text |
| `order` | Sort order in the sidebar etc. (smaller first) |
| `aliases` | Alternative names resolvable by wikilinks |
| `tags` | Tags (shown on tag list pages) |
| `date` / `updated` | Created / updated dates (recent updates, sorting) |
| `draft` | `true` makes it a draft (not published) |
| `showSubpanel` | Whether to show the subpanel (TOC, minigraph) |
| `isSubpage` | Treat as a subpage (category derivation goes one level deeper) |
| `stableId` | Immutable page ID (UUID). Do not hand-write it; assign with `npm run assign-stable-ids` and never change or remove it |

Unknown fields fail the build (typo detection).

## Wikilinks
Link articles with `[[Page name]]`. File names, titles, and aliases all resolve. Links to nonexistent pages are colored differently, so you can link to articles you plan to write later.

```md
[[Writing articles]]
[[Writing articles|Change the display text]]
[[Writing articles#Frontmatter]]
```

## Categories and tags
Categories are derived from the file path. For example, `en/guide/writing.md` is in category "guide". Category list pages and sidebar sections are generated automatically. Category name translations go in the `category.<name>` keys of `src/i18n/*.custom.ts`.

Tags come from the `tags` frontmatter field and are used on tag list pages and for filtering the page list.

## Multiple languages
Separate locales into `src/content/wiki/ja/`, `en/`, `eo/`, and so on. The same article goes at the same relative path and shares its `stableId`. Locales without the article show a fallback of the default locale (canonical and hreflang are still correct).

## Images
Put images in `public/` and reference them with root-relative paths such as `/images/xxx.png`, or place them next to the article and use relative paths. Images in articles can be clicked to enlarge (images wrapped in links are excluded).
