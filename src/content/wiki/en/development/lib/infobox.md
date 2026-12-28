---
title: Infobox
description: Development notes on the Infobox component and its data-resolution library.
order: 18
aliases: [infobox.ts, Infobox.astro]
tags: [component, data]
date: 2026-12-28
updated: 2026-12-28
stableId: f01b0792-abb8-420d-b290-5ff064396d88
---
`@components/Infobox.astro` is a right-floated information box. Data resolution and validation live in `@lib/infobox.ts`, and loading uses `loadDataJson` from [[data.ts]]. In article bodies, use the `:::infobox` syntax described below.

## Usage
```astro
<Infobox src="characters" id="1" />
<Infobox title="Title" fields={[{ label: 'HP', value: '10' }]} />
```
- `src` loads `src/data/<src>.json`. Directly specified props take precedence over the JSON.
- The object form is `{ title, image, body, fields }`, where `fields` is an array of `{ label, value }`.
- The array form selects an element by `id`. `name` becomes the title, `image` / `body` are used as-is, and every other key becomes a field row. IDs are compared as strings, so a numeric ID in JSON is fine.
- Field values may be strings, numbers, booleans, or arrays of those (comma-separated). Keys with `null` produce no row. Nested objects are an error.
- A root-relative `image` path (`/images/...`) gets the base path prepended.
- A missing file, a wrong shape, or an unknown ID fails the build with an exception instead of printing a message on the published page.
- On narrow screens (`--sidebar-collapsed`) the float is dropped and the box spans the content width.

## Article syntax
`remarkDirectives` in `@lib/directives/index.ts` renders a directive syntax in article bodies (talk posts go through the same path).

:::infobox[Title]
Body text (Markdown allowed)

- Label: value
- Label2: value2
:::

```md
:::infobox[Title]{src="characters" id="1" image="/images/a.png"}
Body text (Markdown allowed)

- Label: value
- Label2: value2
:::

::infobox{src="characters" id="1"}
```
- Only the `src` / `id` / `title` / `image` attributes are allowed; unknown attributes are an error. The `[Title]` label takes precedence over the `title` attribute and the JSON title.
- A bullet list in "Label: value" form becomes field rows and takes precedence over the JSON `fields`. A list that does not match the form renders as ordinary body content.
- The leaf form `::infobox{...}` has no body, and its label becomes the title. The inline form `:infobox[...]` is not supported.
- Unknown directives (such as `:::note`) are an error, because they would otherwise silently disappear.
- Styling lives in `@styles/infobox.css`, shared with the component. `aside` was added to the sanitizer's allowed tags.
- JSON-side validation is strict too: unknown keys in the object form, unknown keys in `fields` entries, and duplicate `id` values (including number/string mixes) or entries without an `id` in the array form are build errors, treated as typos.
