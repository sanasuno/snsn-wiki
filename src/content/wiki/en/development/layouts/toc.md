---
title: Table of contents
description: Development notes on the table of contents component.
order: 5
aliases: [Toc.astro]
tags: [Layout]
date: 2026-12-07
updated: 2026-12-20
stableId: 14af8e78-a5d1-4995-a2e8-3166dd100eea
---
`@layouts/Toc.astro` is the table of contents component displayed in the subpanel.

## Props
```ts
interface Props {
    headings: Array<{
        slug: string;
        depth: number;
        text: string;
    }>;
    locale: Locale;
}
```
- `headings`: Heading information obtained with `render()` ([[Wiki page]])
- `locale`: The page locale

## Display
```ts
const filtered = headings.filter(h => h.depth >= 2 && h.depth <= 4);
```
```astro
{filtered.length > 0 && (
    <nav aria-label={t('toc.title', locale)}>
        <div class="toc-title">
            <i class="fas fa-list-ul" aria-hidden="true"></i>
            {t('toc.title', locale)}
        </div>
        <ol class="toc-nav">
            {filtered.map(heading => (
                <li class={`depth-${heading.depth}`}>
                    <a href={`#${heading.slug}`}>
                        {heading.text}
                    </a>
                </li>
            ))}
        </ol>
    </nav>
)}
```
1. Only headings at depths 2–4 (`h2`–`h4`) are targeted. If there are none, nothing is displayed.
2. Anchor links to each heading are listed, with an indent class according to depth (such as `depth-2`). The indent width is decided in [[Table of contents CSS]].
- Highlighting the current position is done by the [[Table of contents script]] with the `active` class.
- Whether to display the table of contents (the subpanel itself) is determined on the [[MainLayout.astro]] side.
