/**
 * @lib/directives/inline.ts
 * インライン記法（:kbd / :color / :ps / :ruby 等）の変換
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 */
import { buildCache } from '../slug';
import { resolveWikiTarget, wikiHref } from '../wikilink';
import { getKeywordColor, searchTextForKeyword, isHexColor } from '../keyword-color';
import { parseKeys } from '../kbd';
import {
    resolveControllerButton,
    PLATFORM_LABELS,
    type ControllerPlatform,
} from '../controller';
import { element, text, type MdNode } from './mdast';

/**
 * :kbd[Ctrl+Shift+P] を kbd 要素の組み合わせに変換する
 */
export function buildKbd(keys: string): MdNode {
    const keyList = parseKeys(keys);
    if (keyList.length === 0) {
        throw new Error('[kbd] :kbd[...] must not be empty');
    }
    const children: MdNode[] = [];
    keyList.forEach((key, i) => {
        if (i > 0) children.push(element('span', 'kbd-sep', [text('+')]));
        children.push(element('kbd', '', [text(key)]));
    });
    return element('kbd', 'kbd-combo', children);
}


/**
 * :color[テキスト]{keyword="fire" link no-bold} を色付きテキストに変換する。
 * keyword 省略時はテキストから自動検索する。keyword が #rrggbb 形式なら直接指定。
 * link は属性値がリンク先（記事名・スラッグ・https URL）、値なしならテキスト自体がリンク先。
 */
export function buildColor(
    label: string,
    attrs: Record<string, string | null | undefined>,
    base: string,
    locale: string
): MdNode {
    for (const key of Object.keys(attrs)) {
        if (key !== 'keyword' && key !== 'link' && key !== 'no-bold') {
            throw new Error(
                `[color] unknown attribute "${key}" (allowed: keyword, link, no-bold)`
            );
        }
    }
    const keyword = attrs.keyword?.trim();
    let className: string | null = null;
    let style: string | undefined;
    if (keyword) {
        if (keyword.startsWith('#')) {
            if (!isHexColor(keyword)) {
                throw new Error(`[color] invalid hex color: "${keyword}"`);
            }
            style = `color:${keyword}`;
        } else {
            className = getKeywordColor(keyword);
            if (!className) {
                throw new Error(
                    `[color] unknown keyword: "${keyword}" (see src/data/keyword-colors.json)`
                );
            }
        }
    } else {
        className = searchTextForKeyword(label);
    }

    if (attrs["no-bold"] !== undefined && attrs["no-bold"] !== null && attrs["no-bold"] !== '' && attrs["no-bold"] !== 'false') {
        throw new Error('[color] "no-bold" is a flag attribute; write {no-bold} or omit it');
    }
    const classes = ['kw', ...(className ? [className] : [])];
    if (attrs["no-bold"] === undefined || attrs["no-bold"] === 'false') classes.push('kw-bold');

    const link = attrs.link;
    if (link === undefined) {
        return {
            type: 'paragraph',
            data: { hName: 'span', hProperties: { className: classes, ...(style ? { style } : {}) } },
            children: [text(label)],
        };
    }

    const target = (link ?? '').trim() || label.trim();
    let href: string;
    if (/^https?:\/\//.test(target)) {
        href = target;
    } else if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
        throw new Error(`[color] unsupported link scheme: "${target}"`);
    } else {
        const { map, slugs } = buildCache();
        const resolved = resolveWikiTarget(target, map, slugs);
        href = wikiHref(resolved.slug, locale, base);
        classes.push('wikilink');
        if (!resolved.exists) classes.push('wikilink-missing');
    }
    return {
        type: 'paragraph',
        data: {
            hName: 'a',
            hProperties: { className: classes, href, ...(style ? { style } : {}) },
        },
        children: [text(label)],
    };
}



export const CONTROLLER_DIRECTIVES: Record<string, ControllerPlatform> = {
    ps: 'PS',
    xb: 'XB',
    ns: 'NS',
};

/**
 * :ps[×] :xb[A] :ns[A] をコントローラーボタン表示に変換する。
 * 未知のボタンはタイプミスとしてエラーにする。
 */
export function buildControllerButton(platform: ControllerPlatform, button: string, locale: string = 'ja'): MdNode {
    const def = resolveControllerButton(platform, button.trim(), locale);
    if (!def) {
        throw new Error(`[controller] unknown ${platform} button: "${button.trim()}"`);
    }
    const label = `${PLATFORM_LABELS[platform]} ${def.label}`;
    return {
        type: 'paragraph',
        data: {
            hName: 'span',
            hProperties: {
                className: ['ctrl-btn', `ctrl-btn-${def.shape}`, `ctrl-btn--${def.color}`],
                role: 'img',
                ariaLabel: label,
                title: label,
            },
        },
        children: [text(def.symbol)],
    };
}


/**
 * :ruby[漢字]{rt="かんじ"} をルビ表示に変換する。
 * ルビ非対応環境向けに rp の括弧も付ける。
 */
export function buildRuby(
    baseText: string,
    attrs: Record<string, string | null | undefined>
): MdNode {
    for (const key of Object.keys(attrs)) {
        if (key !== 'rt') {
            throw new Error(`[ruby] unknown attribute "${key}" (allowed: rt)`);
        }
    }
    const base = baseText.trim();
    const rt = attrs.rt?.trim();
    if (!base) {
        throw new Error('[ruby] :ruby[...] must not be empty');
    }
    if (!rt) {
        throw new Error('[ruby] rt is required: :ruby[漢字]{rt="かんじ"}');
    }
    return element('ruby', '', [
        text(base),
        element('rp', '', [text('(')]),
        element('rt', '', [text(rt)]),
        element('rp', '', [text(')')]),
    ]);
}
