---
title: Lightbox script
description: Development notes on the lightbox script for enlarging images in articles.
order: 14
aliases: [lightbox.ts]
tags: [Layout]
date: 2026-12-26
updated: 2026-12-26
stableId: 27f88f57-ab61-4329-9cb1-5ddd7d56f0b4
---
`@scripts/lightbox.ts` is a lightbox that enlarges images in articles on click. It is called from [[Main script]]. It uses no external library and is implemented with the native `<dialog>` element (`showModal()`).

## Specification
- It targets images inside `.article-content`. Images wrapped in links are excluded, giving priority to navigation to the link target.
- Each image is wrapped in `button.lightbox-trigger` to make it a button (`aria-haspopup="dialog"`, with a label in the form "Enlarge image: alt text"). With the keyboard, it can be reached with Tab and opened with Enter / Space.
- The enlarged view is a `<dialog class="lightbox">` assembled in JS and opened with `showModal()`. It can be closed with Esc (standard behavior), a click on the backdrop, or the close button (×). On close, focus returns to the button that opened it (standard behavior).
- If the page has multiple images, the previous/next buttons (‹ / ›) and the ← / → keys move between them (wrapping around at the ends). A "current position / total" counter is also shown. With only one image, the previous/next buttons and counter are not shown.
- The caption shows the image's `title`, or its `alt` if there is no title. If neither exists, no caption is shown.
- While it is open, background scrolling is stopped (`body.lightbox-open`).
- Label text is passed by [[Main layout]] via `data-lightbox-*-label` attributes on the `html` element (translation keys `lightbox.open` / `lightbox.close` / `lightbox.prev` / `lightbox.next`).
- Appearance uses the `.lightbox` classes in [[Main content CSS]]; since they use theme variables, both light and dark themes are supported. The backdrop (`::backdrop`) is translucent black in both themes.
- With JS disabled, images are neither turned into buttons nor given a dialog; they are displayed normally.

## Tests
`tests/lightbox.test.ts` pins down the pure functions for previous/next wraparound and caption selection ([[Tests]]). DOM manipulation itself is covered by build verification and checking in a real browser.
