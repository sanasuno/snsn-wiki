---
title: Slug-mapo
description: Disvolvigaj notoj pri la slug-mapo kaj ĝia kaŝmemoro.
order: 8
aliases: [slug.ts]
tags: [Slug]
date: 2026-12-07
updated: 2026-12-25
stableId: 2dded4d1-e290-45b1-98f0-050cae22bc64
---
`@lib/slug.ts` estas la biblioteko, kiu skanas la vikidosierojn kaj konstruas kaj kaŝmemorigas la slug-mapon uzatan por ligilrezolucio. La normaligon mem prizorgas [[slug-core.ts]].

## Importoj
```ts
import * as fs from 'fs';
import * as path from 'path';
import { parseFrontmatter } from 'astro/markdown';
import { slugify, normalizeSlugLike } from './slug-core';
```
- Ĉar ĝi estas uzata ankaŭ tra [[wikilink.ts]], kiu estas ŝargata el [[astro.config.ts]], ĝi importas per relativa vojo anstataŭ per kromnomo.
- `wikiDir` estas `src/content/wiki`, rezoluta relative al `process.cwd()`. La kaŝmemoro estas nur en la memoro kaj ne estas skribata sur diskon.

## SlugMapCache
La tipo de la kaŝmemoro.

```ts
interface SlugMapCache {
    map: SlugMap;
    slugs: Set<string>;
    mtime: number;
    fileListKey: string;
}
```
- `map`: mapado de ŝlosiloj por ligilrezolucio (dosiernomoj, titoloj kaj kromnomoj transformitaj en slug-ojn) al normaligitaj slug-oj
- `slugs`: la aro de ekzistantaj slug-oj en formo `<locale>/<slug>` (por ekzistokontroloj)
- `mtime`: la plej lasta modiftempo inter la vikidosieroj
- `fileListKey`: ŝlosilo konstruita el la dosierlisto (por detekti aldonon aŭ forigon de dosieroj)

## getDirLatestMtime()
Interna funkcio, kiu rekursive akiras la plej lastan modiftempon de ĉiuj dosieroj sub dosierujo.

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
1. Se la dosierujo ne ekzistas, redonas `0`.
2. Rekursas en subdosierujojn, kaj por dosieroj prenas la maksimuman `mtimeMs`.
3. Dosieroj, por kiuj `stat` malsukcesas, produktas eraron kaj estas preterlasataj.

## register()
Interna funkcio, kiu registras korespondon de ŝlosilo al slug en la slug-mapo.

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
1. Malplenaj ŝlosiloj ne estas registrataj.
2. Se malsamaj slug-oj konfliktas por la sama ŝlosilo, averto estas eldonata kaj la slug kun la pli malprofunda hierarkio estas preferata. Ĉe la sama profundo, tiu unue registrita estas konservata.

## scanWikiFiles()
Funkcio, kiu rekursive skanas la vikidosierujon kaj konstruas la slug-mapon kaj la slug-aron.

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
1. Skanas la erojn ordigitajn laŭ nomo (por teni la prioritatordon stabila kiam estas konfliktoj).
2. Preterlasas dosierojn krom `.md`.
3. Prenas la kapon de `prefix` kiel la lokaĵon kaj la reston kiel dosierujojn, kaj kreas la normaligitan slug-on per <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code>. La slug de la hejmpaĝo (`index.md`) fariĝas la malplena ĉeno `''`.
4. Legas la frontmatter-on. Malnetoj (`draft: true`) ne estas registrataj.
5. La registrataj ŝlosiloj estas la dosiernomo (krom `index`), la frontmatter-a `title`, kaj ĉiu el `aliases`, pasigitaj tra <code>[[slug-core.ts#slugify|slugify()]]</code>.
6. Aldonas `<locale>/<slug>` al la slug-aro.

La analizado de la frontmatter estas farata de `parseNormalizedFrontmatter()`, kiu normaligas CRLF al LF antaŭ ol pasigi ĝin al `parseFrontmatter` el `astro/markdown`.

## listWikiFiles()
Interna funkcio, kiu rekursive akiras la liston de relativaj vojoj de MD-dosieroj en dosierujo. Ĝi estas uzata por detekti aldonon aŭ forigon de dosieroj (`fileListKey`).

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
Funkcio, kiu akiras la kaŝmemoron de la slug-mapo. Ĝi estas uzata en vikiligila transformo ([[wikilink.ts]]), la filtrilo de la retejmapo ([[astro.config.ts]]) kaj la genero de grafikaj datumoj ([[graph/data.ts]]).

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
1. Se ĝi estis kontrolita ene de la lasta sekundo, redonas la enmemoran kaŝmemoron tian, kia ĝi estas (bremsante la kontrolon mem).
2. Kalkulas la plej lastan mtime de la vikidosieroj kaj la ŝlosilon de la dosierlisto, kaj se ili kongruas kun la enmemora kaŝmemoro, ne reskanas.
3. Se ili ne kongruas, reskanas por ĉiu lokaĵo per `scanWikiFiles()` kaj konservas la rezulton en la enmemora kaŝmemoro.

## resetCache()
Funkcio, kiu devigas reskanon ĉe la sekva `buildCache()`.

```ts
export function resetCache(): void {
    _cache = null;
    _lastCheck = 0;
}
```
- Vokata el `wikiLinkReload` en [[astro.config.ts]], kiam vikidosiero estas ŝanĝita sur la disvolviga servilo.

## resolveSlug()
Funkcio, kiu rezolutas slug-on el teksto.

```ts
export function resolveSlug(text: string, map: SlugMap): string {
    const key = slugify(text);
    return Object.hasOwn(map, key) ? map[key] : normalizeSlugLike(text);
}
```
1. Pasigas la tekston tra <code>[[slug-core.ts#slugify|slugify()]]</code> kaj serĉas ĝin en la mapo.
2. Se ĝi estas en la mapo, redonas tiun slug-on; alie redonas la tekston mem normaligitan (traktatan kiel ligilon al paĝo, kiu ne ekzistas).

Ambigvaj ŝlosiloj (kolizioj inter samnomaj dosieroj, titoloj kaj aliasoj) ne estas escepto: la malpli profunda slug venkas, kaj je la sama profundo la unue skanita restas. La averto indikas la solvon (`resolved to "..."`).
