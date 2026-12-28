---
title: Sanitizer
description: Development notes on the hast plugin that filters raw HTML in the body through an allowlist.
order: 14
aliases: [sanitize.ts]
tags: [Development, Security]
date: 2026-12-25
updated: 2026-12-25
stableId: 41b202e8-24c8-4be6-be46-cc7e6d4df512
---
`@lib/sanitize.ts` is a Sätteri hast plugin that filters raw HTML in the body through an allowlist. Content is `.md` (plain Markdown) only, so code execution as in MDX is not possible, but raw HTML is output as-is, so — as the equivalent of MediaWiki's Sanitizer — only allowed tags, allowed attributes, and safe URLs are let through.

- The CI check (`scripts/check-content.mjs`) that rejects dangerous constructs is the first layer; this is the second layer.
- Because it is loaded from [[astro.config.ts]], alias imports are prohibited.
- Talk post bodies (see the [[Talk library]]) also pass through the same sanitizer.

## Allowlist
- `ALLOWED_TAGS`: tags kept as-is (those generated from Markdown plus safe raw HTML).
- `DROP_TAGS`: tags removed together with their child elements (`script` / `iframe` / `form` / `svg`, etc.).
- Unknown tags that are in neither list have only the tag itself removed, keeping their child elements (unwrapping).
- Attributes are filtered by a list common to all tags (`className` / `id` / `title` / `lang` / `dir`) and per-tag allowlists. Event attributes do not pass. `data-*` attributes added by the code side, such as the wikilink `data-page`, are let through.
- For `input`, only task-list checkboxes (`type="checkbox"`) are kept. Links with `target="_blank"` get `rel="noopener noreferrer"` added.

## isSafeUrl()
Determines whether URL attributes (`href` / `src` / `cite`) are safe. Relative paths, fragments, http(s), mailto, and tel are allowed, and for the `src` of `img` only, `data:image/*` (except SVG) is also allowed. Disguises such as `java\tscript:` with control characters or whitespace inserted are judged after removing them.

## sanitizeStyle()
Validates the `style` attribute. Only Shiki syntax highlighting (color specifications and `--shiki-*` variables) is let through; layout- and loading-related declarations such as `position` and `url()` are dropped. This applies only to `pre` / `code` / `span`.

## sanitizeProperties()
A pure function that filters an element's properties through the allowlist (exported for tests).

## sanitizeRawHtml()
The hast plugin for sanitizing raw HTML (in three passes). It is used together with `features.rawHtml: true` (see [[astro.config.ts]]).

In Sätteri, a structural change to an ancestor element drops patches to its descendant elements, so removal, unwrapping, and attribute cleanup are split into separate passes. The order is "remove dangerous tags → unwrap unknown tags → apply the attribute allowlist". HTML comments are also removed.

## Tests
`tests/sanitize.test.ts` pins down the raw HTML sanitization and the dangerous-construct detection of `scripts/check-content.mjs` (XSS regression) (see [[Tests]]).

For `aria-*` attributes, only descriptive/state ones (`aria-label`, `aria-labelledby`, `aria-describedby`, `aria-hidden`, `aria-current`, `aria-live`, etc.) pass, and enumerated values (such as `aria-hidden="true|false"`) are validated. Attributes that could hijack reading order, such as `aria-owns`, `aria-flowto`, and `aria-activedescendant`, are dropped.
