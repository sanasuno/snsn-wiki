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

/** Markdown のバックスラッシュエスケープ対象（ASCII句読点） */
const ESCAPABLE = /[!-/:-@\[-`{-~]/;

/**
 * テキストノードの値が原文のどこに対応するかを探し、エスケープされていた
 * 文字の値内インデックスを返す。`\[[Home]]` は値では `[[Home]]` になり
 * エスケープ情報が消えるため、原文と突き合わせて復元する。
 * 対応が見つからない場合（実体参照など）は null。
 */
function matchValueInSource(
    value: string,
    source: string,
    from: number,
): { end: number; escaped: Set<number> } | null {
    if (!value) return null;
    for (let start = from; start < source.length; start++) {
        if (source[start] !== value[0] && !(source[start] === '\\' && source[start + 1] === value[0])) {
            continue;
        }
        const escaped = new Set<number>();
        let i = 0;
        let j = start;
        while (i < value.length && j < source.length) {
            if (source[j] === '\\' && source[j + 1] === value[i] && ESCAPABLE.test(value[i])) {
                escaped.add(i);
                i++;
                j += 2;
            } else if (source[j] === value[i]) {
                i++;
                j++;
            } else {
                break;
            }
        }
        if (i === value.length) return { end: j, escaped };
    }
    return null;
}

/** 開き [[ か閉じ ]] がエスケープされているか（表セル内の \| は区切りとして扱う） */
function isEscapedLink(escaped: Set<number>, m: RegExpMatchArray): boolean {
    return hasEscaped(escaped, m.index!, 2) || hasEscaped(escaped, m.index! + m[0].length - 2, 2);
}

/** 値の範囲内にエスケープされた文字があるか */
function hasEscaped(escaped: Set<number>, start: number, length: number): boolean {
    for (let i = start; i < start + length; i++) {
        if (escaped.has(i)) return true;
    }
    return false;
}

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

export interface WikiLinkRef {
    /** 書かれたリンク先（表示名・アンカーを除く） */
    target: string;
    /** 解決後のスラッグ（ロケール無し） */
    slug: string;
    /** リンク先記事が存在するか */
    exists: boolean;
}

/**
 * 本文中のウィキリンクをすべて返す（リンク切れ検査用）
 * 描画側（remarkWikiLinks）と同じ AST を走査し、同じテキストノードだけを対象にする。
 * コードブロック・インラインコード内やエスケープ済み \[[...]] は含まない。
 */
export function extractAllWikiLinks(body: string, slugs: Set<string>, slugMap: Record<string, string>): WikiLinkRef[] {
    const found: WikiLinkRef[] = [];
    const seen = new Set<string>();
    const pattern = new RegExp(wikilinkPattern, 'g');
    const visit = (node: Nodes) => {
        if (node.type === 'link' || node.type === 'linkReference') return;
        if (node.type === 'text') {
            const pos = (node as { position?: { start: { offset: number }; end: { offset: number } } }).position;
            const slice = pos ? body.slice(pos.start.offset, pos.end.offset) : '';
            const matched = slice ? matchValueInSource(node.value, slice, 0) : null;
            const escaped = matched && matched.end === slice.length ? matched.escaped : new Set<number>();
            for (const m of node.value.matchAll(pattern)) {
                if (isEscapedLink(escaped, m)) continue;
                const target = m[1].trim();
                if (seen.has(target)) continue;
                seen.add(target);
                const { slug, exists } = resolveWikiTarget(target, slugMap, slugs);
                found.push({ target, slug, exists });
            }
        }
        if ('children' in node) (node.children as Nodes[]).forEach(visit);
    };
    visit(markdownToMdast(body) as Nodes);
    return found;
}

/**
 * 本文中のウィキリンクが指す、存在するページのスラッグ（ロケール無し）を返す（MiniGraph 用）
 */
export function extractWikiLinks(body: string, slugs: Set<string>, slugMap: Record<string, string>): string[] {
    return [...new Set(
        extractAllWikiLinks(body, slugs, slugMap)
            .filter((link) => link.exists)
            .map((link) => link.slug)
    )];
}

/**
 * ウィキリンクを HTML リンクに変換する Sätteri mdast プラグイン
 */
export function remarkWikiLinks(options: { base?: string; locale?: string } = {}): MdastPluginDefinition {
    const base = options.base?.replace(/\/$/, '') ?? '';
    // 原文との対応付け用カーソル（テキストノードは文書順に訪問される想定。
    // 同じ原文の再描画では先頭から探し直す）
    let lastSource = '';
    let cursor = 0;
    const escapedIndicesFor = (value: string, source: string): Set<number> => {
        if (!source) return new Set();
        if (source !== lastSource) {
            lastSource = source;
            cursor = 0;
        }
        const matched = matchValueInSource(value, source, cursor)
            ?? matchValueInSource(value, source, 0);
        if (!matched) return new Set();
        cursor = matched.end;
        return matched.escaped;
    };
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
            const escaped = escapedIndicesFor(text, ctx.source ?? '');
            const newNodes: PhrasingContent[] = [];
            let last = 0;
            let m: RegExpExecArray | null;

            while ((m = pattern.exec(text)) !== null) {
                // \[[Home]] のようにエスケープされたものはリンク化しない
                if (isEscapedLink(escaped, m)) continue;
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