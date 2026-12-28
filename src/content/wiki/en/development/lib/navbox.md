---
title: Navigation box
description: Development notes on the navigation box (the Navbox component and ::navbox syntax).
order: 27
aliases: [navbox.ts, Navbox.astro]
tags: [component, syntax]
date: 2026-12-29
updated: 2026-12-29
stableId: e66ffbdb-c5b6-4060-8493-f48ced9af8cc
---
`@components/Navbox.astro` is a navigation box grouping links to related articles. Resolution and validation live in `@lib/navbox.ts`, the article syntax in `@lib/directives/layout.ts`, and styling in `@styles/navbox.css`.

## Data
Definitions live in `src/data/navboxes.json`. Links are article names or slugs (the same resolution as wikilinks) or https URLs; use `{ "text": "label", "link": "article" }` to change the display text.

```json
{
    "sample": {
        "title": "独自記法",
        "titleLink": "directives",
        "rows": [
            { "label": "インライン", "links": ["キー表示", "ルビ表示"] }
        ]
    }
}
```

## Usage
```astro
<Navbox id="sample" />
```
In article bodies, write it as a leaf directive (talk posts go through the same path).

```md
::navbox{id="sample"}
```

## Example
::navbox{id="sample"}

## Rules
- Unknown ids, unknown keys, empty titles/labels/links, and invalid schemes are errors. Links to missing articles get `wikilink-missing`.
- External links (https) automatically get `target="_blank" rel="noopener"`.
- `icon` is a Font Awesome class name. Icons not in the subset do not display.
- On narrow screens, labels and links stack vertically.
