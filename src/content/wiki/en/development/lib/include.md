---
title: Article inclusion
description: Development notes on article inclusion (transclusion, the Include component and ::include syntax).
order: 21
aliases: [include.ts, Include.astro]
tags: [component, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 1afd0fee-e557-4769-a7aa-a8fcb3444feb
---
`@components/Include.astro` includes another article's body. Target resolution lives in `@lib/include.ts`, and the article syntax and rendering are handled by `remarkDirectives` in `@lib/directives/index.ts`. Styling is in `@styles/include.css`.

## Usage
```astro
<Include slug="development/lib/kbd" />
```
In article bodies, write it as a leaf directive (talk posts go through the same path).

```md
::include{slug="development/lib/kbd"}
```

## Rules
- The slug goes through the same resolution as wikilinks (file name, title, aliases). If it does not exist in the requested locale it falls back to the default locale, and the `locale` attribute can specify it explicitly.
- The included body is rendered through wikilinks, the custom syntax, the sanitizer, and code-block headers. There is no syntax highlighting (same as talk posts).
- Circular references (including self-reference), depth over 5, and missing articles fail the build with an exception instead of printing a message on the published page. Cycle detection passes the include chain explicitly through the recursion. Astro's `render(entry)` only returns a component and the body renders later, so detection that depends on the rendering context, such as AsyncLocalStorage, does not work.
- The header links to the included article's title. IDs from raw HTML in the body get a prefix to avoid colliding with the host article, and internal anchors follow.
- Included bodies do not count toward the host article's search index, graph, or table of contents.
