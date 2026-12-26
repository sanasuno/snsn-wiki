---
title: Collection loader
description: Development notes on the collection loader.
order: 5
aliases: [content.config.ts]
tags: [Wiki pages]
date: 2026-10-23
updated: 2026-12-25
stableId: 061b57b3-119b-42e2-85d5-1da4d813a0cd
---
`./src/content.config.ts` is Astro's content collection definition file. It defines how wiki pages are loaded, how IDs are generated, and the frontmatter schema.

## Imports
```ts
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { buildCache, resetCache } from './lib/slug';
```
- `defineCollection`: the function that declares a content collection. It describes the rules for handling content.
- `glob`: a loader that searches the filesystem for target files.
- `z`: the schema validation library `Zod`. It validates loaded data.

## tag
Processing that normalizes and validates tag strings.
```ts
const tag = z.string()
    .transform((s) => s.normalize('NFKC').toLowerCase().trim())
    .refine(
        (s) => s.length > 0 && s !== '.' && s !== '..' && !/[\/\\?#%:*"<>|\u0000-\u001f]/.test(s),
        'Tag must be non-empty and must not contain / \\ ? # % : * " < > | control chars, or be "." / ".."'
    );
```
1. Requires the tag to be a string.
2. Applies NFKC normalization, converts letters to lowercase, and removes leading and trailing whitespace.
3. Forbids empty strings, `.` and `..`, and tags containing special characters (`/ \ ? # % : * " < > |` and control characters).

## optionalDate
Processing that converts and validates dates.
```ts
const optionalDate = z.preprocess((v) => v ?? undefined, z.coerce.date().optional());
```
1. Converts `null` to `undefined`.
2. Converts values interpretable as dates into `Date` objects.
3. Values not interpretable as dates cause a validation error (the point is to remove only the `null` of a blank `date:` first, because `z.coerce.date()` would turn `null` into 1970-01-01).

## withLinkIndex
Because the rendered body also depends on other files (whether link targets exist, their titles and aliases), this wrapper wraps the loader and mixes the link index (`buildCache()` in [[slug.ts]]) into the digest, so the body is re-rendered when the index changes. It is applied to both the `wiki` and `talk` collections.

## wiki
The wiki page collection definition.

### loader
Defines the files to load and how IDs are generated.
```ts
loader: withLinkIndex(glob({
    base: './src/content/wiki',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, '')
}),
```
#### base
The directory containing the files to load.
```ts
base: './src/content/wiki',
```
It targets files under the `./src/content/wiki` directory.

#### pattern
The condition for files to load.
```ts
pattern: '**/*.md',
```
It targets all .md files under `wiki`. MDX (`.mdx`) is excluded because it would mean build-time code execution, and the CI check (`scripts/check-content.mjs`) also rejects it.

#### generateId
A function that generates a unique ID for each article. `entry` represents the target file's path.
```ts
generateId: ({ entry }) => entry.replace(/\.md$/, '')
```
The ID is the file path with its extension (`.md`) removed. Since the directory structure matches the ID, articles can be identified by file path.

### schema
Defines the specification of the metadata written in wiki page frontmatter.
```ts
schema: z.strictObject({
    title: z.string(),
    description: z.string().optional(),
    order: z.number().default(99999999),
    aliases: z.array(z.string()).default([]),
    tags: z.array(tag).default([]).transform((tags) => [...new Set(tags)]),
    date: optionalDate,
    updated: optionalDate,
    draft: z.boolean().default(false),
    showSubpanel: z.boolean().default(true),
    isSubpage: z.boolean().default(false),
    stableId: z.uuid().optional(),
}),
```
`strictObject()` disallows undefined properties, which makes it possible to catch typos.
- `title`: page title (string, required)
- `description`: page description (string, optional)
- `order`: page display order (smaller numbers appear higher) (integer, optional, default 99999999)
- `aliases`: page aliases (array of strings, optional)
- `tags`: page tags (deduplicated) (array of tags, optional)
- `date`: page creation date (YYYY-MM-DD format, optional)
- `updated`: page update date (YYYY-MM-DD format, optional)
- `draft`: draft flag (true/false, optional, default false)
- `showSubpanel`: subpanel display flag (true/false, optional, default true)
- `isSubpage`: subpage flag (true/false, optional, default false)
- `stableId`: immutable page ID (UUID, optional). Used to match comments and talk. Once assigned, it is never changed or deleted. Generation is done by `npm run assign-stable-ids` / Sveltia's UUID field, never by hand (see `docs/comments.md` in the repository).

## talk
The collection definition for talk pages (editing discussion, [[Talk pages]]). It is a separate collection from articles and is not included in article-oriented navigation such as search, recent updates, or the sidebar.

- The loader is `withLinkIndex(glob({ base: './src/content/talk', pattern: '**/*.md', ... }))`, and the ID is the relative path without the extension. The locale is determined by the placement directory.
- The schema is `articleStableId` (the target article's `stableId`, UUID, required), `draft` (default false), and `topics` (an array of `title` / `resolved` / `posts`). Posts have `author` / `date` / `body` (Markdown).
- A nonexistent `articleStableId` (orphaned talk) and duplicates within the same locale are rejected by `check:content` and build-time validation ([[Talk library]]).

## collections
Publishes the defined `wiki` collection to Astro.
```ts
export const collections = { wiki, talk };
```
