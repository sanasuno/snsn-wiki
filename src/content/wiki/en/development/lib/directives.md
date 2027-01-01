---
title: Article syntax (directives overview)
description: Development notes on the overall structure and common policy of the custom syntax plugin.
order: 25
aliases: [directives.ts, remarkDirectives]
tags: [記法, ライブラリ]
date: 2026-12-28
updated: 2026-12-28
stableId: 1d8f3786-2a5f-49aa-962e-1d24f0d5f4ae
---
`@lib/directives/` is the Sätteri mdast plugin `remarkDirectives`, which renders the custom syntax (directives) usable in article bodies and talk posts. For user-facing writing instructions see [[Custom syntax]]; details of each notation are on the individual pages in the table below.

## Notation list
| Notation | Form | Implementation | Details |
|---|---|---|---|
| `:::infobox[Title]{src="…"}` / `::infobox{…}` | Container / leaf | `directives/infobox.ts` | [[Infobox]] |
| `::include{slug="…"}` | Leaf | `directives/include.ts` | [[Article inclusion]] |
| `::::tabs` / `:::tab[Label]` | Container | `directives/layout.ts` | [[Tabs]] |
| `::::columns{cols=2}` / `:::col` | Container | `directives/layout.ts` | [[Column layout]] |
| `:kbd[Ctrl+Shift+P]` | Inline | `directives/inline.ts` | [[Key display]] |
| `:ps[×]` `:xb[A]` `:ns[A]` | Inline | `directives/inline.ts` | [[Controller buttons]] |
| `:color[Text]{keyword="fire"}` | Inline | `directives/inline.ts` | [[Keyword coloring]] |
| `:ruby[漢字]{rt="かんじ"}` | inline | `directives/inline.ts` | [[Ruby text]] |
| `::navbox{id="sample"}` | leaf | `directives/layout.ts` | [[Navigation box]] |
| `::datatable{src="datatable-sample"}` | leaf | `directives/layout.ts` | [[Data table]] |

Shared parts (mdast node creation, attribute validation, label detection) live in `directives/mdast.ts`, and dispatch is in `directives/index.ts`. The `remarkDirectives` body needed for recursive include rendering is injected from index to avoid circular imports. The overall rendering pipeline (ordering with [[Wikilinks]], sanitization, and the code block header) is defined by `@lib/markdown-pipeline.ts`.

## Common policy
- Unknown block directives and unknown attributes are treated as typos and fail the build with an exception. No error text is shown on public pages.
- Unknown inline directives also occur in ordinary prose (for example `node:test`), so they are restored to the original string with its original formatting. `:foo{bar=1}` is displayed as :foo{bar=1}.
- Attributes are validated against a per-notation allowlist. Handling of value-less and flag attributes is also explicit per notation (for example `no-bold` in `:color`).
- In the search index, only the structural parts of the notation (name and attributes) are removed; labels and body text remain (see [[Search library]]). Notation quoted inside code blocks remains as text.

## Examples
Inline use looks like key display :kbd[Ctrl+Shift+P], controller buttons :ps[×] :xb[A] :ns[A], and coloring :color[Fire]{keyword="fire"}.

:::infobox[Example]
- Kind: infobox
- Renders without src too
:::

::::tabs
:::tab[Overview]
Tab body text.
:::
:::tab[Details]
The other panel.
:::
::::

::::columns{cols=2}
:::col
Left column.
:::
:::col
Right column.
:::
::::

Article inclusion is written as follows (shown here as code).

```md
::include{slug="guide/writing"}
```

## Tests
`tests/directives.test.ts` pins down rendering and errors for each notation and restoration of unknown inline directives (see [[Tests]]).
