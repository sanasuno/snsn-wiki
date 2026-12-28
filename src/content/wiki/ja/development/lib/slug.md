---
title: スラッグマップ
description: スラッグマップとキャッシュの開発メモです。
order: 8
aliases: [slug.ts]
tags: [スラッグ]
date: 2026-12-07
updated: 2026-12-25
stableId: 2dded4d1-e290-45b1-98f0-050cae22bc64
---
`@lib/slug.ts` は、ウィキファイルの走査と、リンク解決用スラッグマップの構築・キャッシュを行うライブラリです。正規化そのものは [[slug-core.ts]] が担当します。

## インポート
```ts
import * as fs from 'fs';
import * as path from 'path';
import { parseFrontmatter } from 'astro/markdown';
import { slugify, normalizeSlugLike } from './slug-core';
```
- [[astro.config.ts]] から読み込まれる [[wikilink.ts]] 経由でも使われるため、エイリアスではなく相対パスで import します。
- `wikiDir` は `src/content/wiki` で、`process.cwd()` 基準で解決します。キャッシュはメモリ内のみで、ディスクには書きません。

## SlugMapCache
キャッシュの型です。

```ts
interface SlugMapCache {
    map: SlugMap;
    slugs: Set<string>;
    mtime: number;
    fileListKey: string;
}
```
- `map` : リンク解決用キー（ファイル名・タイトル・alias をスラッグ化したもの）から正規化スラッグへの対応表
- `slugs` : `<locale>/<slug>` 形式の実在スラッグ集合（存在判定用）
- `mtime` : ウィキファイル群の最新更新時刻
- `fileListKey` : ファイル一覧から作るキー（ファイルの増減検出用）

## getDirLatestMtime()
ディレクトリ以下の全ファイルの最新更新時刻を再帰的に取得する内部関数です。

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
1. ディレクトリが存在しない場合は `0` を返します。
2. サブディレクトリは再帰し、ファイルは `mtimeMs` の最大値を取ります。
3. `stat` に失敗したファイルはエラーを出して読み飛ばします。

## register()
スラッグマップにキーとスラッグの対応を登録する内部関数です。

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
1. 空キーは登録しません。
2. 同じキーに異なるスラッグが競合した場合は警告を出し、階層の浅いスラッグを優先します。同深度の場合は先に登録された方を残します。

## scanWikiFiles()
ウィキディレクトリを再帰走査し、スラッグマップとスラッグ集合を構築する関数です。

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
1. エントリを名前順にソートして走査します（競合時の優先順位を安定させるため）。
2. `.md` 以外のファイルは読み飛ばします。
3. `prefix` の先頭をロケール、残りをディレクトリとして、<code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> で正規化スラッグを作ります。トップページ（`index.md`）のスラッグは空文字 `''` になります。
4. フロントマターを読みます。下書き（`draft: true`）は登録しません。
5. キーとして登録するのは、ファイル名（`index` を除く）、フロントマターの `title`、各 `aliases` を <code>[[slug-core.ts#slugify|slugify()]]</code> したものです。
6. `<locale>/<slug>` をスラッグ集合に追加します。

フロントマターの解析は `parseNormalizedFrontmatter()` が行い、CRLF を LF に正規化してから `astro/markdown` の `parseFrontmatter` に渡します。

## listWikiFiles()
ディレクトリ内の MD ファイルの相対パス一覧を再帰的に取得する内部関数です。ファイルの増減検出（`fileListKey`）に使います。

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
スラッグマップのキャッシュを取得する関数です。ウィキリンク変換（[[wikilink.ts]]）、サイトマップのフィルタ（[[astro.config.ts]]）、グラフデータ生成（[[graph/data.ts]]）で使います。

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
1. 直近1秒以内に確認済みの場合は、メモリキャッシュをそのまま返します（確認処理自体の間引き）。
2. ウィキファイル群の最新 mtime とファイル一覧キーを計算し、メモリキャッシュと一致すれば再走査しません。
3. 一致しない場合はロケールごとに `scanWikiFiles()` で再走査し、結果をメモリキャッシュに保持します。

## resetCache()
次の `buildCache()` で必ず再走査させる関数です。

```ts
export function resetCache(): void {
    _cache = null;
    _lastCheck = 0;
}
```
- dev サーバーでウィキファイルが変更されたときに [[astro.config.ts]] の `wikiLinkReload` から呼ばれます。

## resolveSlug()
テキストからスラッグを解決する関数です。

```ts
export function resolveSlug(text: string, map: SlugMap): string {
    const key = slugify(text);
    return Object.hasOwn(map, key) ? map[key] : normalizeSlugLike(text);
}
```
1. テキストを <code>[[slug-core.ts#slugify|slugify()]]</code> してマップを引きます。
2. マップにあればそのスラッグを、なければテキスト自体を正規化したものを返します（存在しないページへのリンクとして扱われます）。

曖昧なキー（同名ファイル・タイトル・alias の衝突）は例外にはせず、浅いスラッグが勝ち、同深度では先に走査した方が残ります。警告には解決先（`resolved to "..."`）を明示します。
