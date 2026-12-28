---
title: ウィキリンク
description: ウィキリンク処理の開発メモです。
order: 7
aliases: [wikilink.ts]
tags: [ウィキページ, スラッグ]
date: 2026-12-07
updated: 2026-12-25
stableId: 02a23d38-8410-4052-a966-7339b96e5e41
---
`@lib/wikilink.ts` は、本文中のウィキリンク記法を HTML リンクに変換する Sätteri mdast プラグインと、グラフ生成用のリンク抽出を提供するライブラリです。

## インポート
```ts
import type { Nodes, PhrasingContent } from 'mdast';
import { markdownToMdast, type MdastPluginDefinition } from 'satteri';
import { fileURLToPath } from 'node:url';
import { slug as githubSlug } from 'github-slugger';
import { translations, defaultLocale } from '../i18n/i18n.config';
import { buildCache, resolveSlug } from './slug';
import { normalizeSlugLike } from './slug-core';
```
- [[astro.config.ts]] から読み込まれるため、エイリアスおよびエイリアスを使う `./i18n` は import できません。`../i18n/i18n.config` と `./slug`、`./slug-core` を相対パスで読み込みます。
- `locales` は `translations` のキーから作ります。

## wikilinkPattern
ウィキリンク記法にマッチする正規表現パターンです。描画側と抽出側で共有します。

```ts
const wikilinkPattern = '\\[\\[([^\\]|#]+)(?:#([^\\]|]*))?(?:\\|([^\\]]*))?\\]\\]';
```
- キャプチャ1: ページ名（`]`、`|`、`#` を含まない1文字以上）
- キャプチャ2: `#` の後の見出し名（省略可）
- キャプチャ3: `|` の後の表示テキスト（省略可）

サポートする記法は次の3形式です。
- `[[ページ名]]` : ページ名がそのまま表示テキストになります。
- `[[ページ名|表示名]]` : 表示テキストを指定します。
- `[[ページ名#見出し]]` / `[[ページ名#見出し|表示名]]` : ページ内の見出しアンカーへリンクします。

## resolveTarget()
リンク先のスラッグと存在判定を行う内部関数です。描画側と抽出側の両方から使います。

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
1. 存在判定は全ロケールに対して行います。対象ロケールに記事がなくてもフォールバックページが生成されるためです。
2. ページ名を <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> で正規化した実パスが存在する場合は、それを最優先します。
3. 実パスが存在しない場合は <code>[[slug.ts#resolveSlug|resolveSlug()]]</code> でファイル名・タイトル・alias から解決します。

## extractWikiLinks()
本文中のウィキリンクが指す、存在するページのスラッグ（ロケール無し）を重複なしで返す関数です。グラフデータ生成（[[graph/data.ts]]）で使います。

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
1. 本文を mdast に変換します（コンテンツは通常Markdownのみ）。
2. AST を再帰走査します。リンク要素（`link` / `linkReference`）の内部は走査しません。
3. テキストノードの中のウィキリンクを `resolveTarget()` で解決し、存在するページだけを `Set` に集めます。
- 描画側（`remarkWikiLinks()`）と同じ AST を走査し、同じテキストノードだけを対象にするため、グラフの辺と実際に描画されるリンクが一致します。

## remarkWikiLinks()
ウィキリンクを HTML リンクに変換する Sätteri mdast プラグインです。[[astro.config.ts]] の `markdown.processor` に登録されています。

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
1. テキストノードの親がリンク要素の場合は何もしません（リンクのネスト防止）。
2. 現在のロケールは、`options.locale` が指定されればそれを、なければ処理中ファイルのパス（`src/content/wiki/<locale>/...` または `src/content/talk/<locale>/...`）から判定します。判定できない場合はデフォルトロケールを使います。トーク投稿本文（[[トークライブラリ]]）のようにファイルに紐付かない Markdown では `locale` を明示します。
3. <code>[[slug.ts#buildCache|buildCache()]]</code> でスラッグマップとスラッグ集合を取得します。

マッチごとの置換処理は次のとおりです。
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
1. マッチ前のテキストをそのままテキストノードとして残します。
2. ページ名・アンカー・表示テキストを取り出します。表示テキストが空の場合はページ名を使います。
3. `resolveTarget()` でリンク先を解決します。
4. `href` は現在のロケールのまま生成します。対象ロケールに記事がない場合はフォールバックページが表示されます。アンカーは `github-slugger` で見出し ID と同じ形式に変換します。
5. リンクノードを生成します。存在するページには `wikilink` クラス、存在しないページには `wikilink wikilink-missing` クラスを付けます。`data-page` 属性には解決後のスラッグを常に入れます。

マッチが1件もないテキストノードは置換せず、そのまま返します。欠落リンクの見た目は [[メインコンテンツ CSS]] の `.wikilink-missing` で色分けされます。

`\[[ページ名]]` のようにエスケープされたものはリンク化しません。テキストノードの値ではエスケープ情報が消えるため、原文（プラグイン文脈の `ctx.source`）と突き合わせて判定します。グラフ用の `extractWikiLinks()` もエスケープを数えません。
