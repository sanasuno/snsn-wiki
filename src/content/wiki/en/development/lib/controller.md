---
title: Controller buttons
description: Development notes on controller-button display (the ControllerButton component and :ps syntax).
order: 20
aliases: [controller.ts, ControllerButton.astro]
tags: [component, syntax]
date: 2026-12-28
updated: 2026-12-28
stableId: 24cdbfe7-70d2-4bdb-b977-314d53db1ccf
---
`@components/ControllerButton.astro` displays a controller button. Definitions and input normalization live in `@lib/controller.ts`, and the article syntax is handled by `remarkDirectives` in `@lib/directives/index.ts`. Styling is in `@styles/controller.css`.

## Usage
```astro
<ControllerButton platform="PS" button="×" />
```
In article bodies, write it as an inline directive (talk posts go through the same path).

```md
Confirm with :ps[×] / :xb[A] / :ns[A]
```

Confirm with :ps[×] / :xb[A] / :ns[A]

## Rules
- Platforms are `PS` / `XB` / `NS` (lowercase `:ps` `:xb` `:ns` in the syntax).
- Button names absorb case and full/half width, and aliases work (PS `X` / `バツ` → ×, `O` / `マル` → ○, D-pad `上` / `up` → ↑, and so on).
- Colors are carried by classes (`ctrl-btn--blue`, etc.). Passing them via CSS variables in inline styles does not work because the article sanitizer filters style attributes.
- The NS ABXY colors are a positional color coding, not the real hardware look (white letters on gray).
- An unknown button in the article syntax is an error. The component falls back to plain text such as `PS FOO`.
- `role="img"` and an `aria-label` (for example "PlayStation バツボタン") are set for screen readers. `role` / `ariaLabel` were added to the sanitizer's allowed attributes.
- Screen-reader labels are localized (ja / en / eo; the article locale for the article syntax, the `locale` prop for the component; unknown locales fall back to Japanese). For example, in en it is "PlayStation Cross button".
- Button background colors keep a contrast ratio of at least 4.5 against white text (pinned by `tests/contrast.test.ts`).
