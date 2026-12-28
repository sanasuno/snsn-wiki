---
title: Code blocks
description: Development notes on the hast plugin that adds a header with the language name and a copy button to code blocks.
order: 16
aliases: [code-block.ts]
tags: [Development]
date: 2026-12-25
updated: 2026-12-25
stableId: c20e0d33-d2a1-45de-be40-89cd2fb0249f
---
`@lib/code-block.ts` is a Sätteri hast plugin that adds a header with the language name and a copy button to code blocks.

- Alias imports are forbidden, because it is loaded from [[astro.config.ts]].
- Code blocks in talk post bodies ([[Talk library]]) get the same header.

## codeBlockHeader()
Wraps the `pre` element in `div.code-block` and adds a header (`div.code-block-header`). The header contains the language name (`span.code-block-lang`) and a copy button (`button.code-block-copy`).

- The [[Sanitizer]] drops `button` elements in the body, so this must be placed after `sanitizeRawHtml()`. Buttons written as raw HTML in the body are removed as before, and only the button added by the code remains.
- The language is taken from the `data-language` attribute of the Shiki-highlighted `pre`, or, if absent, from the `language-*` class of `code` (for example unhighlighted talk posts).
- With no language specified (including `plaintext` / `text`), the language name is not shown and the header contains only the copy button. Values that do not look like a language ID (such as an arbitrary string written in the `data-language` of raw HTML) are also not shown.
- Because of how `wrapNode` works, the header ends up after the `pre` in the DOM, so its display position is moved up with CSS (flex `order`) ([[Main content CSS]]).

## languageLabel()
A pure function that returns the display name for a language ID. It holds a mapping table such as `ts` → `TypeScript` and `sh` → `Shell`, and returns the language ID as-is for anything not in the table. For the equivalent of no language specified, it returns `undefined`.

## Enabling the copy button
The button itself is output at build time, but the label text and click handling are attached by `setupCodeBlockCopy()` in `@scripts/code-block.ts` ([[Main script]]). Until it is enabled, the button is hidden by CSS, so no unpressable button is shown when JS is disabled, while the language name and the code itself remain readable. When there is no language name either, the whole header is hidden.

- The label text is passed by the [[Main layout]] via attributes such as `data-copy-label` on the `html` element (translation keys `code.copy` / `code.copied` / `code.copyFailed`).
- Copying uses the Clipboard API, falling back to `execCommand('copy')` in environments where it is unavailable. Success or failure is announced by swapping the button label for 2 seconds.

## Tests
`tests/code-block.test.ts` pins down the language name conversion, the header attachment, and the ordering with the sanitizer (that `button` elements in the body are dropped) ([[Tests]]).
