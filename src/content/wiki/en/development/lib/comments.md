---
title: Comments library
description: Development notes on the configuration types and the validation and mapping logic of the optional comments feature.
order: 13
aliases: [comments.ts, Comments.astro, CustomComments.astro]
tags: [Development, Comments]
date: 2026-12-25
updated: 2026-12-25
stableId: 2113caa5-44a7-48fe-9552-5f65d1d60436
---
`@lib/comments.ts` holds the configuration types and the validation and mapping logic of the optional comments feature (off by default). For user-facing instructions, see `docs/comments.md` in the repository.

## Policy
- The officially supported states are two: "none" (`none`) and "giscus". `custom` is an escape hatch to connect at your own responsibility, and the core does not guarantee its contents.
- Articles are mapped to comment threads using the frontmatter `stableId` (an immutable UUID). It does not depend on the slug, path, or base path, so renaming does not split threads. The name `pageId` is not used, because it is an existing term referring to the path-derived `entry.id`.
- Threads are split per locale (the mapping key is `<stableId>:<locale>`).
- Path aliases are not used, because this is also loaded from [[astro.config.ts]].

## CommentsConfig
The discriminated union type written in `comments` in [[site.config.ts]].

```ts
export type CommentsConfig =
    | { provider: 'none' }
    | {
          provider: 'giscus';
          repo: string;        // GitHub リポジトリ "owner/name"
          repoId: string;      // giscus 設定画面で発行されるリポジトリID
          category: string;    // Discussions カテゴリ名
          categoryId: string;  // giscus 設定画面で発行されるカテゴリID
          reactionsEnabled?: boolean;
      }
    | { provider: 'custom' };
```

## validateCommentsConfig()
Validates the comments configuration and, if anything is missing, throws an exception to fail the build. This avoids the silent failure of "only the comment section ends up empty". It is called when [[astro.config.ts]] is loaded.

- For `giscus`, `repo` / `repoId` / `category` / `categoryId` are required, and `repo` must be in `owner/name` format.
- An unknown `provider` is an error.

## commentTerm() / giscusLang()
- `commentTerm(stableId, locale)` returns the mapping key `<stableId>:<locale>`.
- `giscusLang(locale)` returns the `data-lang` for giscus. Languages not available in giscus (such as eo) fall back to `en`.

## resolveComments()
Resolves the comment rendering information per page (the return value is `ResolvedComments`).

- With `provider: 'none'`, returns `{ kind: 'none' }`, and neither a comment section nor any external script is rendered at all.
- If comments are enabled but a page has no `stableId`, or it is not in UUID format, an exception is thrown to fail the build (so that a comment section without a mapping is not silently shown). The format check uses `STABLE_ID_PATTERN`.

## Components
`src/components/comments/Comments.astro` is the comment section at the end of an article. The provider branching is contained here, and the layout side ([[Main content]]) does not know about it.

- `giscus`: Lazily loaded with `IntersectionObserver` when it approaches the screen. Theme switching follows via `postMessage` (`setConfig`) to the iframe. Mapping is done with `data-mapping="specific"`, `data-strict="1"`, and `data-term`.
- `custom`: Inserts `CustomComments.astro` (which you provide yourself). `stableId` / `term` / `locale` / `theme` / `title` are passed as props, and theme changes are notified with the CustomEvent `snsn:theme-change`.

## Tests
`tests/comments.test.ts` pins down the configuration validation, the mapping key, and the language fallback ([[Tests]]).

Unknown configuration keys (anything other than the keys allowed for each `provider`) are also an error, treated as typos. `reactionsEnabled` must be a boolean.
