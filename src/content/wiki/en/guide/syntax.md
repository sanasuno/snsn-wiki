---
title: Custom syntax
description: Infoboxes, key display, tabs, columns, and other article syntax.
order: 3
tags: [guide, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 1c6d5fc6-84a4-49c4-a6a6-3d7cc6efce36
---
In addition to regular Markdown, the following custom syntax works in article bodies (and talk posts). Mistakes fail the build instead of printing error text on the published page.

## Infobox
Display an infobox from JSON data (`src/data/<name>.json`).

```md
:::infobox[Title]{src="characters" id="1" image="/images/a.png"}
- Label: value
- Label2: value2
:::
```

The leaf form without a body, `::infobox{src="characters" id="1"}`, also works. List items in "Label: value" form become field rows and take precedence over JSON values.

## Key display
Writing `:kbd[Ctrl+Shift+P]` renders :kbd[Ctrl+Shift+P]. The `+` key itself is `:kbd[+]`, and in combinations `:kbd[Ctrl+ ++]`.

## Controller buttons
Writing `:ps[×]` `:xb[A]` `:ns[A]` renders :ps[×] :xb[A] :ns[A]. Aliases such as PS `X` / `バツ` and `O` / `マル`, and lowercase, also work.

## Keyword coloring
Writing `:color[Fire]{keyword="fire"}` renders :color[Fire]{keyword="fire"}. Without `keyword`, the text is searched automatically (:color[氷属性]). Keyword-to-color mapping is defined in `src/data/keyword-colors.json` and `src/styles/keyword-color.css`. Add `link` to make it a link, `no-bold` to remove the bold. Direct colors such as `keyword="#ff0000"` also work.

## Including articles
Include another article's body as-is. Circular references and missing articles are build errors.

```md
::include{slug="guide/writing"}
```

## Tabs
::::tabs
:::tab[Overview]
Tab body. Without JS, all panels stack vertically and stay readable.
:::
:::tab[Details]
The other panel. Arrow keys also move between tabs.
:::
::::

Written as follows.

```md
::::tabs
:::tab[Overview]
Body
:::
:::tab[Details]
Body
:::
::::
```

## Columns
::::columns{cols=2}
:::col
Left column.
:::
:::col
Right column. On narrow screens it collapses to one column.
:::
::::

Written as follows. `cols` is 2 to 4; when omitted, columns arrange automatically by width.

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

## Navigation box
Place a set of links to related articles with `::navbox{id="sample"}`. Definitions live in `src/data/navboxes.json`.

::navbox{id="sample"}

## Ruby text
You can add readings like :ruby[漢字]{rt="かんじ"}. Write it as `:ruby[漢字]{rt="かんじ"}`.

## Data files
JSON files in `src/data/` serve as data sources for infoboxes, keyword coloring, and similar features. They are read at build time; missing files or broken JSON are build errors.

## Escaping wikilinks
Writing `\[[Page name]]` displays it as-is without turning it into a link.
