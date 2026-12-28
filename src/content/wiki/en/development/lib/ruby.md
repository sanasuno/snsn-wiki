---
title: Ruby text
description: Development notes on ruby text (the Ruby component and :ruby syntax).
order: 26
aliases: [Ruby.astro]
tags: [component, syntax]
date: 2026-12-29
updated: 2026-12-29
stableId: e3d30027-ac97-4353-bbcf-e2b964b39ca5
---
`@components/Ruby.astro` is the ruby text component. The article syntax is handled by `buildRuby` in `@lib/directives/inline.ts`, and styling by `@styles/ruby.css`.

## Usage
```astro
<Ruby rt="かんじ" text="漢字" />
```
In article bodies, write it as an inline directive (talk posts go through the same path).

```md
:ruby[漢字]{rt="かんじ"}
```

## Example
これは:ruby[漢字]{rt="かんじ"}です。:ruby[振り仮名]{rt="ふりがな"}のように熟語全体にも付けられます。

## Rules
- `rt` (the reading) is required. An empty base text or unknown attributes are errors.
- Parentheses in `rp` are included for environments without ruby support.
- Raw HTML `<ruby>漢字<rt>かんじ</rt></ruby>` also works because those tags are in the sanitizer allowlist.
- Both the base text and the reading are included in the search index.
