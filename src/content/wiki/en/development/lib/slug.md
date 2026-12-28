---
title: Slug map
description: Development notes on the slug map and its cache.
order: 8
aliases: [slug.ts]
tags: [Slug]
date: 2026-12-07
updated: 2026-12-25
stableId: 2dded4d1-e290-45b1-98f0-050cae22bc64
---
`@lib/slug.ts` is the library that scans the wiki files and builds and caches the slug map used for link resolution. Normalization itself is handled by [[slug-core.ts]].

## Imports
```ts
import * as fs from 'fs';
import * as path from 'path';
import { parseFrontmatter } from 'astro/markdown';
import { slugify, normalizeSlugLike } from './slug-core';
```
- Because it is also used via [[wikilink.ts]], which is loaded from [[astro.config.ts]], it imports by relative path rather than by alias.
- `wikiDir` is `src/content/wiki`, resolved relative to `process.cwd()`. The cache is in memory only and is not written to disk.

## SlugMapCache
The type of the cache.

```ts
interface SlugMapCache {
    map: SlugMap;
    slugs: Set<string>;
    mtime: number;
    fileListKey: string;
}
```
- `map`: a mapping from link-resolution keys (file names, titles, and aliases turned into slugs) to normalized slugs
- `slugs`: the set of existing slugs in `<locale>/<slug>` form (for existence checks)
- `mtime`: the latest modification time among the wiki files
- `fileListKey`: a key built from the file list (for detecting files being added or removed)

## getDirLatestMtime()
An internal function that recursively obtains the latest modification time of all files under a directory.

```ts
function getDirLatestMtime(dir: string): number {
    let latest = 0;
    if (!fs.existsSync(dir)) return latest;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true})) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            latest = Math.max(latest, getDirLatestMtime(fullPath));
        } else {
            try {
                latest = Math.max(latest, fs.statSync(fullPath).mtimeMs);
            } catch (error) {
                console.error(`Error getting mtime for file ${fullPath}:`, error);
            }
        }
    }
    return latest;
}
```
1. If the directory does not exist, returns `0`.
2. Recurses into subdirectories, and for files takes the maximum `mtimeMs`.
3. Files for which `stat` fails produce an error and are skipped.

## register()
An internal function that registers a key-to-slug correspondence in the slug map.

```ts
const depth = (s:string) => s.split('/').length;

function register(map: SlugMap, key: string, slug: string): void {
    if (!key) return;
    if (Object.hasOwn(map, key) && map[key] !== slug) {
        console.warn(`[slugmap] ambiguous key "${key}": "${map[key]}" / "${slug}" -> resolved to "${resolved}" ...`);
        if (depth(slug) < depth(map[key])) map[key] = slug;
        return;
    }
    map[key] = slug;
}
```
1. Empty keys are not registered.
2. If different slugs conflict for the same key, a warning is issued and the slug with the shallower hierarchy is preferred. At the same depth, the one registered first is kept.

## scanWikiFiles()
A function that recursively scans the wiki directory and builds the slug map and the slug set.

```ts
export function scanWikiFiles(dir: string, slugs: Set<string>, prefix: string, map: SlugMap): void {
    const entries = fs.readdirSync(dir, { withFileTypes: true})
        .sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            scanWikiFiles(fullPath, slugs, `${prefix}/${entry.name}`, map);
            continue;
        }
        if (!/\.md$/.test(entry.name)) continue;

        const [locale, ...dirs] = prefix.split('/');
        const baseName = entry.name.replace(/\.md$/, '');
        const baseSlug = normalizeSlugLike([...dirs, baseName].join('/'));

        try {
            const { meta } = parseNormalizedFrontmatter(fs.readFileSync(fullPath, 'utf-8'));
            if (meta.draft === true) continue;
            if (baseName !== 'index') register(map, slugify(baseName), baseSlug);
            if (typeof meta.title === 'string') register(map, slugify(meta.title), baseSlug);
            if (Array.isArray(meta.aliases)) {
                for (const a of meta.aliases) {
                    if (typeof a === 'string') register(map, slugify(a), baseSlug);
                }
            }
            slugs.add(`${locale}/${baseSlug}`);
        } catch (error) {
            console.error(`Error reading file ${fullPath}:`, error);
        }
    }
}
```
1. Scans the entries sorted by name (to keep the priority order stable when there are conflicts).
2. Skips files other than `.md`.
3. Takes the head of `prefix` as the locale and the rest as directories, and creates the normalized slug with <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code>. The slug of the home page (`index.md`) becomes the empty string `''`.
4. Reads the frontmatter. Drafts (`draft: true`) are not registered.
5. The keys registered are the file name (excluding `index`), the frontmatter `title`, and each of `aliases`, passed through <code>[[slug-core.ts#slugify|slugify()]]</code>.
6. Adds `<locale>/<slug>` to the slug set.

Frontmatter parsing is done by `parseNormalizedFrontmatter()`, which normalizes CRLF to LF before passing it to `parseFrontmatter` from `astro/markdown`.

## listWikiFiles()
An internal function that recursively obtains the list of relative paths of MD files in a directory. It is used for detecting files being added or removed (`fileListKey`).

```ts
function listWikiFiles(dir: string, prefix=''): string[] {
    if (!fs.existsSync(dir)) return [];
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            out.push(...listWikiFiles(fullPath, rel));
        } else if (/\.md$/.test(entry.name)) {
            out.push(rel);
        }
    }
    return out.sort();
}
```

## buildCache()
A function that obtains the slug map cache. It is used in wikilink conversion ([[wikilink.ts]]), the sitemap filter ([[astro.config.ts]]), and graph data generation ([[graph/data.ts]]).

```ts
export function buildCache(): SlugMapCache {
    if (_cache && Date.now() - _lastCheck < 1000) return _cache;
    _lastCheck = Date.now();

    const wikiMtime = getDirLatestMtime(wikiDir);
    const fileListKey = listWikiFiles(wikiDir).join('|');
    if (_cache && _cache.mtime === wikiMtime && _cache.fileListKey === fileListKey) return _cache;

    const map: SlugMap = {};
    const slugs = new Set<string>();
    if (fs.existsSync(wikiDir)) {
        for (const d of fs.readdirSync(wikiDir, { withFileTypes: true })) {
            if (d.isDirectory()) scanWikiFiles(path.join(wikiDir, d.name), slugs, d.name, map);
        }
    }
    _cache = { map, slugs, mtime: wikiMtime, fileListKey };
    return _cache;
}
```
1. If it was checked within the last second, returns the in-memory cache as-is (throttling the check itself).
2. Computes the latest mtime of the wiki files and the file list key, and if they match the in-memory cache, does not rescan.
3. If they do not match, rescans per locale with `scanWikiFiles()` and keeps the result in the in-memory cache.

## resetCache()
A function that forces a rescan on the next `buildCache()`.

```ts
export function resetCache(): void {
    _cache = null;
    _lastCheck = 0;
}
```
- Called from `wikiLinkReload` in [[astro.config.ts]] when a wiki file is changed on the dev server.

## resolveSlug()
A function that resolves a slug from text.

```ts
export function resolveSlug(text: string, map: SlugMap): string {
    const key = slugify(text);
    return Object.hasOwn(map, key) ? map[key] : normalizeSlugLike(text);
}
```
1. Passes the text through <code>[[slug-core.ts#slugify|slugify()]]</code> and looks it up in the map.
2. If it is in the map, returns that slug; otherwise returns the text itself normalized (treated as a link to a page that does not exist).

Ambiguous keys (collisions between same-named files, titles, and aliases) are not an exception: the shallower slug wins, and at the same depth the first scanned remains. The warning states the resolution (`resolved to "..."`).
