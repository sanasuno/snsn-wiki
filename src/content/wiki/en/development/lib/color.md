---
title: Keyword coloring
description: Development notes on keyword coloring (the Color component and :color syntax).
order: 22
aliases: [keyword-color.ts, Color.astro]
tags: [component, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 072b8c9a-8dc2-419d-aecf-f8869169dfd7
---
`@components/Color.astro` colors text according to a keyword. The logic lives in `@lib/keyword-color.ts`, and the article syntax is handled by `remarkDirectives` in `@lib/directives/index.ts`.

## Table
The mapping from keywords to color classes lives in `src/data/keyword-colors.json`.

```json
{
    "colors": { "fire": "kw-fire" },
    "aliases": { "炎": "fire" }
}
```

The color classes themselves are defined in `@styles/keyword-color.css` (colors are not written directly in the JSON, so dark mode can be adjusted). Add new keywords to both places. The bundled table and CSS are sample definitions. An alias pointing to a keyword missing from `colors` is an error.

## Usage
```astro
<Color keyword="fire" text="炎属性" />
```
In article bodies, write it as an inline directive (talk posts go through the same path).

```md
:color[炎属性]{keyword="fire"}
:color[氷属性]
:color[キー表示]{keyword="fire" link}
```

:color[炎属性]{keyword="fire"}
:color[氷属性]
:color[キー表示]{keyword="fire" link}

## Rules
- Without `keyword`, the text is searched automatically. The longest match wins, and ties go to the earliest position. No match means no color (bold only).
- A `keyword` in `#rgb` / `#rrggbb` / `#rrggbbaa` form is a direct color. Invalid forms are errors.
- An explicitly specified unknown keyword is an error (typo detection).
- With `link`, the attribute value is the target (article name, slug, or https URL); without a value, the text itself is the target. Article links go through the same resolution as wikilinks, and missing articles get `wikilink-missing`. Schemes other than http/https are errors.
- `no-bold` disables the bold.
- The component also supports slots, but then `keyword` is required.
- Light colors keep a contrast ratio of at least 4.5 against the `#f0f0f0` background, and dark colors at least 4.5 against `#1a1a1a` (pinned by `tests/contrast.test.ts`). Choose colors by this standard when adding keywords too.
