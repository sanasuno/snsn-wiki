---
title: Column layout
description: Development notes on the column layout (the Columns/Col components and ::::columns syntax).
order: 24
aliases: [Columns.astro, Col.astro]
tags: [component, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 7dec33e7-f2b9-4e63-bbaf-210ee3468b25
---
`@components/Columns.astro` / `@components/Col.astro` are the column layout components. The article syntax is handled by `remarkDirectives` in `@lib/directives/index.ts`, and styling by `@styles/columns.css`.

## Usage
```astro
<Columns cols={2}>
    <Col>Left column</Col>
    <Col>Right column</Col>
</Columns>
```
In article bodies, write it as nested container directives (talk posts go through the same path).

```md
::::columns{cols=2}
:::col
Left column
:::
:::col
Right column
:::
::::
```

## Example
::::columns{cols=2}
:::col
This is the left column. Custom syntax such as :kbd[Ctrl] also works inside columns.
:::
:::col
This is the right column. If the column count does not match, columns wrap to multiple rows.
:::
::::

## Rules
- `cols` is an integer from 2 to 4. When omitted, columns arrange automatically by width (minimum 200px). Out-of-range or fractional values are errors.
- `cols` is carried by a `data-cols` attribute, not inline styles, because the article sanitizer drops `grid-template-columns`.
- On screens 640px or narrower, columns collapse to one.
- No columns, a non-column child, or a `:::col` outside `::::columns` is an error.
