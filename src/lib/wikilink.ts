/**
 * @lib/wikilink.ts
 * ウィキリンク処理用プラグイン
 * ※ astro.config.ts から読み込まれるため、エイリアスおよびエイリアスを使う './i18n' は import 禁止
 */
import type { Nodes, PhrasingContent } from 'mdast';
import { markdownToMdast, type MdastPluginDefinition } from 'satteri';
import { fileURLToPath } from 'node:url';
import { slug as githubSlug } from 'github-slugger';
import { locales, resolveLocale, localeFromContentPath } from './locale';
import { buildWikiUrl } from './url';
import { buildCache, resolveSlug } from './slug';
import { normalizeSlugLike } from './slug-core';

const wikilinkPattern = '\\[\\[([^\\]|#]+)(?:#([^\\]|]*))?(?:\\|([^\\]]*))?\\]\\]';

/** リンク先を解決する。存在判定は全ロケール（fallback ページが生成されるため） */
export function resolveWikiTarget(pageName: string, slugMap: Record<string, string>, slugs: Set<string>) {
    const has = (s: string) => locales.some((l) => slugs.has(`${l}/${s}`));
    // 実パスの完全一致を、ファイル名・タイトル・alias より優先する
    const direct = normalizeSlugLike(pageName);
    const slug = direct && has(direct) ? direct : resolveSlug(pageName, slugMap);
    const exists = has(slug);
    return { slug, exists };
}

/** スラッグから記事URLを作る（ロケールは現在のまま。無ければ fallback ページが表示される） */
export function wikiHref(slug: string, locale: string, base: string, anchor = ''): string {
    return buildWikiUrl(base, locale, slug, anchor ? githubSlug(anchor) : '');
}

/**
 * 本文中のウィキリンクが指す、存在するページのスラッグ（ロケール無し）を返す（MiniGraph 用）
 * 描画側（remarkWikiLinks）と同じ AST を走査し、同じテキストノードだけを対象にする
 */
export function extractWikiLinks(body: string, slugs: Set<string>, slugMap: Record<string, string>): string[] {
    const found = new Set<string>();
    const pattern = new RegExp(wikilinkPattern, 'g');
    const visit = (node: Nodes) => {
        if (node.type === 'link' || node.type === 'linkReference') return;
        if (node.type === 'text') {
            for (const m of node.value.matchAll(pattern)) {
                const { slug, exists } = resolveWikiTarget(m[1].trim(), slugMap, slugs);
                if (exists) found.add(slug);
            }
        }
        if ('children' in node) (node.children as Nodes[]).forEach(visit);
    };
    visit(markdownToMdast(body) as Nodes);
    return [...found];
}

/**
 * ウィキリンクを HTML リンクに変換する Sätteri mdast プラグイン
 */
export function remarkWikiLinks(options: { base?: string; locale?: string } = {}): MdastPluginDefinition {
    const base = options.base?.replace(/\/$/, '') ?? '';
    return {
        name: 'remark-wiki-links',
        text(node, ctx) {
            // 祖先にリンクがある場合は変換しない（[*[[Home]]*](url) のような
            // 入れ子で壊れたHTMLになるのを防ぐ）
            let ancestor: unknown = ctx.parent(node);
            while (ancestor) {
                const type = (ancestor as { type?: string }).type;
                if (type === 'link' || type === 'linkReference') return;
                ancestor = ctx.parent(ancestor as never);
            }

            const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
            // トーク投稿などファイルに紐付かない Markdown では locale を明示する
            const currentLocale = resolveLocale(options.locale, localeFromContentPath(filePath));

            const { map: slugMap, slugs } = buildCache();
            const text = node.value;

            const pattern = new RegExp(wikilinkPattern, 'g');
            const newNodes: PhrasingContent[] = [];
            let last = 0;
            let m: RegExpExecArray | null;

            while ((m = pattern.exec(text)) !== null) {
                if (m.index > last) newNodes.push({ type: 'text', value: text.slice(last, m.index) });

                const pageName = m[1].trim();
                const anchor = m[2]?.trim() ?? '';
                const displayText = m[3]?.trim() || pageName;
                const { slug, exists } = resolveWikiTarget(pageName, slugMap, slugs);

                const href = wikiHref(slug, currentLocale, base, anchor);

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

            if (newNodes.length === 0) return;
            if (last < text.length) newNodes.push({ type: 'text', value: text.slice(last) });
            ctx.replaceNode(node, newNodes);
        },
    };
}