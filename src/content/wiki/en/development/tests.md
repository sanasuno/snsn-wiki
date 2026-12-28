---
title: Tests
description: Development notes on unit tests.
order: 7
tags: [Development, Tests]
date: 2026-12-07
updated: 2026-12-26
stableId: 97faefca-f69a-42c4-9934-6dfa7f160972
---
`tests/` contains unit tests using Node.js's standard `node:test`. There are no additional test-framework dependencies; TypeScript test files run directly via Node.js 22 type stripping. In principle, targets are limited to pure functions. The exceptions are scanning/fixture tests: `fontawesome-subset.test.ts` scans `src/` and pins down that all Font Awesome icons in use are included in the generated subset CSS (detecting forgotten regeneration), and `data.test.ts` / `directives.test.ts` verify with temporary files and fixture articles. Inconsistencies in Astro-dependent processing are detected by the build in [[CI and deployment]].

## Running
```sh
npm test
```
The script in `package.json` is as follows.
```json
"test": "node --import ./tests/loader.mjs --test \"tests/*.test.ts\""
```
1. `--import ./tests/loader.mjs` registers the loader before tests run.
2. `--test "tests/*.test.ts"` runs all test files under `tests/`.

## loader.mjs
A file that only registers the alias-resolution hook.
```js
import { register } from 'node:module';

register('./hooks.mjs', import.meta.url);
```
- `register()` from `node:module` registers `hooks.mjs` as a module resolution hook.

## hooks.mjs
A minimal hook that lets `node --test` resolve tsconfig paths aliases (`@lib/` etc.) and extensionless relative imports.
```js
const aliases = [
    ['@lib/', 'lib'],
    ['@i18n/', 'i18n'],
    ['@graph/', 'graph'],
    ['@/', ''],
];

function withTsExtension(file) {
    if (existsSync(file)) return file;
    if (existsSync(`${file}.ts`)) return `${file}.ts`;
    return file;
}
```
1. The alias mapping table has the same combinations as the paths in [[tsconfig.json]]. `@lib/` corresponds to `src/lib/`, `@i18n/` to `src/i18n/`, `@graph/` to `src/graph/`, and `@/` to `src/`.
2. `withTsExtension()` adds `.ts` to import targets written without an extension.
3. `resolve()` resolves specifiers starting with an alias to real files and delegates other specifiers to normal resolution. If a relative import fails to resolve, it retries with `.ts` added.

When adding an alias, add it to both tsconfig and this mapping table.

## Test files
| File | Target | Count |
|---|---|---|
| `tests/slug-core.test.ts` | Slug normalization and route conversion in [[slug-core.ts]] | 8 |
| `tests/category.test.ts` | Category hierarchy and translation in [[category.ts]] | 8 |
| `tests/path.test.ts` | Locale retrieval, slug retrieval, and trailing-slash handling in [[path.ts]] | 7 |
| `tests/search.test.ts` | Query splitting, AND, weighting, normalization, code preservation (including fence-length judgment), image alt/autolink preservation, snippets (including grapheme boundaries), DTO validation, and pagination in [[search.ts]] | 36 |
| `tests/recent.test.ts` | Recent-updates extraction in [[recent.ts]] (updated priority, exclusion of dateless pages, same-day title order, count limit) | 4 |
| `tests/sanitize.test.ts` | Raw HTML sanitization in `src/lib/sanitize.ts` and dangerous-syntax detection in `scripts/check-content.mjs` (XSS regression) | 17 |
| `tests/code-theme.test.ts` | That the code-block dual-theme CSS matches Sätteri output (`pre[data-language]`) | 2 |
| `tests/code-block.test.ts` | Language-name conversion, header attachment, and ordering with the sanitizer in [[Code blocks]] | 5 |
| `tests/lightbox.test.ts` | Previous/next cycling and caption selection in the [[Lightbox script]] | 2 |
| `tests/fontawesome-subset.test.ts` | That all Font Awesome icons and utilities used in `src/` are in the subset CSS | 2 |
| `tests/comments.test.ts` | Configuration validation, matching keys, and language fallback in the [[Comments library]] | 12 |
| `tests/stable-id.test.ts` | Assignment, duplicate/retired ID checks, and diff immutability in `scripts/stable-id-lib.mjs` | 17 |
| `tests/talk.test.ts` | Matching, aggregation, and post rendering in the [[Talk library]], plus talk checks in check-content | 15 |
| `tests/data.test.ts` | Path validation, caching, freezing, and error distinction in [[Data JSON loading]] | 7 |
| `tests/infobox.test.ts` | Resolution, validation, and field rows in [[Infobox]] | 15 |
| `tests/kbd.test.ts` | Key combination parsing in [[Key display]] | 4 |
| `tests/controller.test.ts` | Definitions, aliases, and normalization in [[Controller buttons]] | 8 |
| `tests/keyword-color.test.ts` | Search, longest match, and color validation in [[Keyword coloring]] | 6 |
| `tests/directives.test.ts` | Rendering and errors of article syntax (infobox / kbd / controller / include / color / tabs / columns) | 40 |
| `tests/wikilink.test.ts` | Conversion and nested-link suppression in [[Wikilinks]] | 7 |
| `tests/sync-constants.test.ts` | Synchronization check for duplicated constants (DROP_TAGS / STABLE_ID_PATTERN) | 2 |
| `tests/slug.test.ts` | Scanning, registration, ambiguity resolution, and resolution in [[slug.ts]] | 6 |
| `tests/contrast.test.ts` | Contrast ratios of keyword colors and controller buttons | 3 |

233 in total. `slug-core.test.ts` pins down that an empty slug does not return `undefined` or an empty string. The empty-slug rules themselves are in the [[slug-core.ts#routeSlug|routeSlug()]] and other sections.

## Adding tests
1. Place a `*.test.ts` file in `tests/`. Imports can use the same aliases as normal code (`@lib/...`).
2. Write tests with `describe` / `it` from `node:test` and `node:assert/strict`.
3. In principle, limit targets to side-effect-free pure functions. Scanning tests like `fontawesome-subset.test.ts`, which detect forgotten regeneration of generated artifacts, are an exception. Processing that depends on the Astro context is the build verification's responsibility.
