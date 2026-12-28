---
title: Data JSON loading
description: Development notes on the library that loads JSON files under src/data.
order: 16
aliases: [data.ts]
tags: [data]
date: 2026-12-28
updated: 2026-12-28
stableId: e83f95df-039f-483e-b1e7-a85d065c9605
---
`@lib/data.ts` is a library that loads `src/data/<name>.json` at build time. For a fixed file name, importing `@data/x.json` directly is simpler; this library is for when the file name is dynamic or the file may not exist. Do not import it from client-side scripts.

## loadDataJson
```ts
export function loadDataJson<T = unknown>(name: string): T | null
```
- Returns `null` when the file does not exist. Absence is not cached, so creating the file during development makes it readable right away.
- Results are cached together with the file's modification time and re-read when the file changes.
- The return value is deeply frozen and cannot be modified, because the cached reference is returned as-is.
- A `name` pointing outside `src/data` (such as `../`) is an error. Subdirectories are allowed.
- Read errors and parse errors are distinguished, and both are thrown with a `cause`.
- The validity of type `T` is not checked. Validate on the caller's side if needed.

## resetDataCache
Discards the cache. The modification-time check is normally enough, so this is for tests and explicit reloads.
