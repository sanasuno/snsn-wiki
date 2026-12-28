---
title: Key display
description: Development notes on key-combination display (the Kbd component and :kbd syntax).
order: 19
aliases: [kbd.ts, Kbd.astro]
tags: [component, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 0752b768-98b2-49d9-aee5-2734d5575ae4
---
`@components/Kbd.astro` displays a key combination. Parsing lives in `parseKeys` in `@lib/kbd.ts`, and the article syntax is handled by `remarkDirectives` in `@lib/directives/index.ts`. Styling is in `@styles/kbd.css` and also applies to raw HTML `<kbd>`.

## Usage
```astro
<Kbd keys="Ctrl+Shift+P" />
```
In article bodies, write it as an inline directive (talk posts go through the same path).

```md
Save with :kbd[Ctrl+Shift+P]
```
Save with :kbd[Ctrl+Shift+P]

## Parsing rules
- Keys are separated by `+`, and surrounding whitespace is ignored.
- `++` is a literal `+` inside a key name (`Ctrl++` is a single key, "Ctrl+").
- The `+` key itself is written alone as `+`, or `Ctrl+ ++` in a combination.
- An empty `:kbd[]` is an error. Unknown inline directives also occur in ordinary prose, so they are left as their original text.
- Rendering wraps the whole combination in an outer `kbd`: `<kbd class="kbd-combo"><kbd>Ctrl</kbd>…</kbd>`.
