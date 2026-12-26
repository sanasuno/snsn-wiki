---
title: site.config.ts
description: Development notes on site.config.ts.
order: 4
aliases: [site.config.ts]
tags: [Development, Configuration]
date: 2026-11-17
updated: 2026-12-25
stableId: b3e40d0d-4c22-42d8-b4ad-a3f277372107
---
`site.config.ts` defines the basic settings used across the whole site. It is mainly loaded by [[astro.config.ts]], where it is validated and processed so it can be used as configuration.
- `as const` is attached to prevent rewriting.

## url
Specifies the site's absolute URL.
```ts
url: 'https://example.com',
```
- When publishing, change it to the production site's domain.

## basePath
Specifies the path from which the site is served. Set it when serving from a subdirectory.
```ts
basePath: '/',
```
- Leave it as `/` if not needed.

## startYear
Specifies the year the site started. Used in the footer display.
```ts
startYear: 2026
```

## talkPage
Whether talk pages (editing discussion, [[Talk pages]]) are shown.
```ts
talkPage: true,
```
- Setting it to `false` stops talk pages from being generated, and discussion links no longer appear on article pages. The talk files remain.

## comments
Settings for the optional comments feature ([[Comments library]]). It is disabled by default, and no comment section or external script is output at all.
```ts
comments: { provider: 'none' } as CommentsConfig,
```
- When using GitHub, specify `provider: 'giscus'` along with `repo` / `repoId` / `category` / `categoryId`. Otherwise use `provider: 'custom'` (provided by yourself) or leave it disabled. See `docs/comments.md` in the repository for the procedure.
- The settings are validated when [[astro.config.ts]] is loaded, and missing required values cause a build error.
