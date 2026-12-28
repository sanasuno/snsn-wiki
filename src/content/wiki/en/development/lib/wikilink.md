---
title: Wikilinks
description: Development notes on wikilink processing.
order: 7
aliases: [wikilink.ts]
tags: [Wiki pages, Slug]
date: 2026-12-07
updated: 2026-12-25
stableId: 02a23d38-8410-4052-a966-7339b96e5e41
---
`@lib/wikilink.ts` is a library that provides a Sätteri mdast plugin that converts wikilink notation in the body into HTML links, and link extraction for graph generation.

## Imports
```ts
import type { Nodes, PhrasingContent } from 'mdast';
import { markdownToMdast, type MdastPluginDefinition } from 'satteri';
import { fileURLToPath } from 'node:url';
import { slug as githubSlug } from 'github-slugger';
import { translations, defaultLocale } from '../i18n/i18n.config';
import { buildCache, resolveSlug } from './slug';
import { normalizeSlugLike } from './slug-core';
```
- Because it is loaded from [[astro.config.ts]], aliases and `./i18n`, which uses aliases, cannot be imported. It loads `../i18n/i18n.config`, `./slug`, and `./slug-core` by relative path.
- `locales` is built from the keys of `translations`.

## wikilinkPattern
The regular expression pattern that matches wikilink notation. It is shared by the rendering side and the extraction side.

```ts
const wikilinkPattern = '\\[\\[([^\\]|#]+)(?:#([^\\]|]*))?(?:\\|([^\\]]*))?\\]\\]';
```
- Capture 1: the page name (one or more characters not including `]`, `|`, or `#`)
- Capture 2: the heading name after `#` (optional)
- Capture 3: the display text after `|` (optional)

The supported notations are the following three forms.
- `[[Page name]]`: the page name becomes the display text as-is.
- `[[Page name|Display name]]`: specifies the display text.
- `[[Page name#Heading]]` / `[[Page name#Heading|Display name]]`: links to a heading anchor within the page.

## resolveTarget()
An internal function that determines the slug of the link target and whether it exists. It is used by both the rendering side and the extraction side.

```ts
function resolveTarget(pageName: string, slugMap: Record<string, string>, slugs: Set<string>) {
    const has = (s: string) => locales.some((l) => slugs.has(`${l}/${s}`));
    // 実パスの完全一致を、ファイル名・タイトル・alias より優先する
    const direct = normalizeSlugLike(pageName);
    const slug = direct && has(direct) ? direct : resolveSlug(pageName, slugMap);
    const exists = has(slug);
    return { slug, exists };
}
```
1. The existence check is performed against all locales, because a fallback page is generated even if there is no article in the target locale.
2. If the actual path obtained by normalizing the page name with <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> exists, it takes top priority.
3. If the actual path does not exist, it is resolved from the file name, title, or alias with <code>[[slug.ts#resolveSlug|resolveSlug()]]</code>.

## extractWikiLinks()
A function that returns, without duplicates, the slugs (without locale) of existing pages pointed to by wikilinks in the body. It is used in graph data generation ([[graph/data.ts]]).

```ts
export function extractWikiLinks(body: string, slugs: Set<string>, slugMap: Record<string, string>): string[] {
    const found = new Set<string>();
    const pattern = new RegExp(wikilinkPattern, 'g');
    const visit = (node: Nodes) => {
        if (node.type === 'link' || node.type === 'linkReference') return;
        if (node.type === 'text') {
            for (const m of node.value.matchAll(pattern)) {
                const { slug, exists } = resolveTarget(m[1].trim(), slugMap, slugs);
                if (exists) found.add(slug);
            }
        }
        if ('children' in node) (node.children as Nodes[]).forEach(visit);
    };
    visit(markdownToMdast(body) as Nodes);
    return [...found];
}
```
1. Converts the body to mdast (the content is plain Markdown only).
2. Traverses the AST recursively. The inside of link elements (`link` / `linkReference`) is not traversed.
3. Resolves the wikilinks inside text nodes with `resolveTarget()` and collects only existing pages into a `Set`.
- Because it traverses the same AST as the rendering side (`remarkWikiLinks()`) and targets only the same text nodes, the graph edges match the links actually rendered.

## remarkWikiLinks()
A Sätteri mdast plugin that converts wikilinks into HTML links. It is registered in the `markdown.processor` of [[astro.config.ts]].

```ts
export function remarkWikiLinks(options: { base?: string; locale?: string } = {}): MdastPluginDefinition {
    const base = options.base?.replace(/\/$/, '') ?? '';
    return {
        name: 'remark-wiki-links',
        text(node, ctx) {
            const parent = ctx.parent(node);
            if (parent && (parent.type === 'link' || parent.type === 'linkReference')) return; // ネスト防止

            const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
            const rawLocale = filePath.match(/src[\/]content[\/](?:wiki|talk)[\/]([^\/]+)/)?.[1];
            // トーク投稿などファイルに紐付かない Markdown では locale を明示する
            const currentLocale = isLocale(options.locale)
                ? options.locale
                : isLocale(rawLocale) ? rawLocale : defaultLocale;

            const { map: slugMap, slugs } = buildCache();
            // ...（後述）
        },
    };
}
```
1. If the parent of the text node is a link element, does nothing (to prevent nested links).
2. The current locale is `options.locale` if specified; otherwise it is determined from the path of the file being processed (`src/content/wiki/<locale>/...` or `src/content/talk/<locale>/...`). If it cannot be determined, the default locale is used. For Markdown not tied to a file, such as talk post bodies (see the [[Talk library]]), `locale` is specified explicitly.
3. Obtains the slug map and slug set with <code>[[slug.ts#buildCache|buildCache()]]</code>.

The replacement processing for each match is as follows.
```ts
while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) newNodes.push({ type: 'text', value: text.slice(last, m.index) });

    const pageName = m[1].trim();
    const anchor = m[2]?.trim() ?? '';
    const displayText = m[3]?.trim() || pageName;
    const { slug, exists } = resolveTarget(pageName, slugMap, slugs);

    // ロケールは現在のまま（無ければ fallback ページが表示される）
    const href = `${base}/${currentLocale}/wiki/${slug ? `${slug}/` : ''}${anchor ? `#${githubSlug(anchor)}` : ''}`;

    newNodes.push({
        type: 'link',
        url: href,
        data: {
            hProperties: {
                class: exists ? 'wikilink' : 'wikilink wikilink-missing',
                'data-page': slug,
            },
        },
        children: [{ type: 'text', value: displayText }],
    });
    last = m.index + m[0].length;
}
```
1. Leaves the text before the match as a text node as-is.
2. Extracts the page name, anchor, and display text. If the display text is empty, uses the page name.
3. Resolves the link target with `resolveTarget()`.
4. Generates `href` keeping the current locale. If there is no article in the target locale, the fallback page is shown. The anchor is converted with `github-slugger` into the same form as heading IDs.
5. Generates a link node. Existing pages get the `wikilink` class, and pages that do not exist get the `wikilink wikilink-missing` class. The resolved slug is always put in the `data-page` attribute.

Text nodes with no matches are not replaced and are returned as-is. The appearance of missing links is color-coded by `.wikilink-missing` in [[Main content CSS]].

Escaped forms such as `\[[Page name]]` are not turned into links. Because escape information disappears from the text node value, it is determined by matching against the original source (`ctx.source` in the plugin context). `extractWikiLinks()` for the graph also does not count escapes.
