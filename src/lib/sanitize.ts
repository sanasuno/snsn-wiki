/**
 * @lib/sanitize.ts
 * 本文中の生HTMLを許可リストで濾す Sätteri hast プラグイン
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 *
 * コンテンツは .md（通常Markdown）のみで、MDX のようなコード実行はできない。
 * ただし生HTMLはそのまま出力されるため、MediaWiki の Sanitizer 相当として
 * ここで許可タグ・許可属性・安全なURLだけを通す。
 * CI 検査（scripts/check-content.mjs）が危険構文を弾く第一層で、これは第二層。
 */
import type { HastPluginDefinition } from 'satteri';

/** そのまま残すタグ（Markdown生成分＋安全な生HTML） */
const ALLOWED_TAGS = new Set([
    'a', 'abbr', 'aside', 'b', 'blockquote', 'br', 'caption', 'cite', 'code', 'dd', 'del',
    'details', 'dfn', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'img', 'input', 'ins',
    'kbd', 'li', 'mark', 'nav', 'ol', 'p', 'pre', 'q', 'rp', 'rt', 'ruby', 's',
    'samp', 'section', 'small', 'span', 'strong', 'sub', 'summary', 'sup',
    'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'time', 'tr', 'u', 'ul',
]);

/** 子要素ごと取り除くタグ（中身も含めて危険・不要なもの） */
const DROP_TAGS = new Set([
    'applet', 'area', 'audio', 'base', 'button', 'embed', 'form', 'frame',
    'frameset', 'iframe', 'link', 'map', 'math', 'meta', 'noscript', 'object',
    'option', 'script', 'select', 'source', 'style', 'svg', 'template',
    'textarea', 'title', 'track', 'video',
]);

/** 全タグ共通で許可する属性（hast のプロパティ名表記） */
const GLOBAL_ATTRS = new Set(['className', 'id', 'title', 'lang', 'dir', 'role']);

/**
 * 許可する aria-* 属性（hast のプロパティ名表記）。
 * 説明・状態系だけを通し、aria-owns / aria-flowto / aria-activedescendant の
 * ようにページ構造の読み上げ順を乗っ取れるものは通さない。
 * 値の検証は ARIA_VALUE_RULES で行う（列挙値以外は落とす）。
 */
const ARIA_ATTRS = new Set([
    'ariaLabel', 'ariaLabelledBy', 'ariaDescribedBy', 'ariaDetails',
    'ariaHidden', 'ariaCurrent', 'ariaExpanded', 'ariaControls',
    'ariaPressed', 'ariaSelected', 'ariaChecked', 'ariaDisabled',
    'ariaLive', 'ariaAtomic', 'ariaBusy', 'ariaRoleDescription',
    'ariaKeyShortcuts', 'ariaHasPopup', 'ariaInvalid', 'ariaRequired',
    'ariaReadOnly', 'ariaOrientation', 'ariaSort', 'ariaLevel',
    'ariaPosInSet', 'ariaSetSize',
]);

const ARIA_BOOLEAN = new Set(['true', 'false']);
const ARIA_VALUE_RULES: Record<string, Set<string>> = {
    ariaHidden: ARIA_BOOLEAN,
    ariaExpanded: ARIA_BOOLEAN,
    ariaPressed: new Set(['true', 'false', 'mixed']),
    ariaSelected: ARIA_BOOLEAN,
    ariaChecked: new Set(['true', 'false', 'mixed']),
    ariaDisabled: ARIA_BOOLEAN,
    ariaAtomic: ARIA_BOOLEAN,
    ariaBusy: ARIA_BOOLEAN,
    ariaRequired: ARIA_BOOLEAN,
    ariaReadOnly: ARIA_BOOLEAN,
    ariaCurrent: new Set(['page', 'step', 'location', 'date', 'time', 'true', 'false']),
    ariaLive: new Set(['polite', 'assertive', 'off']),
    ariaHasPopup: new Set(['false', 'true', 'menu', 'listbox', 'tree', 'grid', 'dialog']),
    ariaInvalid: new Set(['false', 'true', 'grammar', 'spelling']),
    ariaOrientation: new Set(['horizontal', 'vertical', 'undefined']),
    ariaSort: new Set(['ascending', 'descending', 'none', 'other']),
};

function isAllowedAria(key: string, value: unknown): boolean {
    if (!ARIA_ATTRS.has(key)) return false;
    const rule = ARIA_VALUE_RULES[key];
    if (rule) return typeof value === 'string' && rule.has(value.toLowerCase());
    if (key === 'ariaLevel' || key === 'ariaPosInSet' || key === 'ariaSetSize') {
        return typeof value === 'number' || (typeof value === 'string' && /^-?\d+$/.test(value));
    }
    // aria-labelledby 等のID参照リストは hast では文字列配列になる
    if (Array.isArray(value)) return value.length > 0 && value.every((v) => typeof v === 'string' && v.length > 0);
    return typeof value === 'string' && value.length > 0;
}

/** タグ別に許可する属性 */
const TAG_ATTRS: Record<string, Set<string>> = {
    a: new Set(['href', 'rel', 'target']),
    blockquote: new Set(['cite']),
    del: new Set(['cite', 'dateTime']),
    details: new Set(['open']),
    img: new Set(['src', 'alt', 'width', 'height', 'loading', 'decoding']),
    input: new Set(['type', 'checked', 'disabled']),
    ins: new Set(['cite', 'dateTime']),
    li: new Set(['value']),
    ol: new Set(['start', 'reversed', 'type']),
    pre: new Set(['tabIndex', 'dataLanguage']),
    q: new Set(['cite']),
    td: new Set(['align', 'colSpan', 'rowSpan']),
    th: new Set(['align', 'colSpan', 'rowSpan', 'scope']),
    time: new Set(['dateTime']),
};

/** URL属性として検査するもの */
const URL_ATTRS = new Set(['href', 'src', 'cite']);

/**
 * URLが安全か判定する。相対パス・フラグメント・http(s)・mailto・tel を許可し、
 * img の src に限り data:image/*（SVG除く）も許可する。
 * 制御文字や空白を挟んだ `java\tscript:` のような偽装は除去してから判定する。
 */
export function isSafeUrl(value: unknown, tagName?: string, attrName?: string): boolean {
    if (typeof value !== 'string') return false;
    const compact = value.replace(/[\u0000-\u0020\u007f]/g, '');
    if (compact === '') return false;
    const scheme = compact.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/)?.[1]?.toLowerCase();
    if (!scheme) return true; // 相対パス・フラグメント・プロトコル相対
    if (scheme === 'http' || scheme === 'https' || scheme === 'mailto' || scheme === 'tel') return true;
    if (scheme === 'data' && tagName === 'img' && attrName === 'src') {
        return /^data:image\/(png|gif|jpe?g|webp)[;,]/i.test(compact);
    }
    return false;
}

const SAFE_STYLE_PROPS = new Set([
    'color', 'background-color', 'font-style', 'font-weight', 'text-decoration',
]);

/**
 * style属性を検証する。Shiki のシンタックスハイライト（色指定と --shiki-* 変数）
 * だけを通し、position や url() 等のレイアウト・読み込み系は落とす。
 */
export function sanitizeStyle(value: unknown): string | undefined {
    if (typeof value !== 'string') return undefined;
    const kept: string[] = [];
    for (const decl of value.split(';')) {
        const m = decl.match(/^\s*(--shiki-[a-z-]+|[a-z-]+)\s*:\s*([^;{}<>]+?)\s*$/i);
        if (!m) continue;
        const prop = m[1].toLowerCase();
        const val = m[2];
        if (!prop.startsWith('--shiki-') && !SAFE_STYLE_PROPS.has(prop)) continue;
        if (/url\s*\(|expression\s*\(|javascript:/i.test(val)) continue;
        kept.push(`${prop}:${val}`);
    }
    return kept.length > 0 ? kept.join(';') : undefined;
}

/**
 * 要素のプロパティを許可リストで濾す（純関数、テスト用に公開）。
 * 戻り値は新しいプロパティオブジェクト。
 */
export type HastProperties = Record<
    string,
    string | number | boolean | (string | number)[] | null | undefined
>;

export function sanitizeProperties(
    tagName: string,
    properties: Record<string, unknown>,
): HastProperties {
    const tag = tagName.toLowerCase();
    const allowed = TAG_ATTRS[tag];
    const out: HastProperties = {};
    for (const [key, value] of Object.entries(properties)) {
        if (key === 'style') {
            // Shiki が付ける pre/code/span の色指定だけを検証して通す
            if (tag === 'pre' || tag === 'code' || tag === 'span') {
                const style = sanitizeStyle(value);
                if (style) out.style = style;
            }
            continue;
        }
        // data-* は wikilink の data-page 等、コード側が付けたものを通す。
        // 生HTML由来でも data 属性自体は実行能力を持たない。
        const isData = key.startsWith('data') && key.length > 4 && /^[A-Z]/.test(key[4]);
        if (key.startsWith('aria') && key.length > 4 && /^[A-Z]/.test(key[4])) {
            if (isAllowedAria(key, value)) out[key] = value as HastProperties[string];
            continue;
        }
        if (!GLOBAL_ATTRS.has(key) && !allowed?.has(key) && !isData) continue;
        if (URL_ATTRS.has(key) && !isSafeUrl(value, tag, key)) continue;
        if (tag === 'input' && key === 'type' && value !== 'checkbox') continue;
        out[key] = value as HastProperties[string];
    }
    // タスクリストのチェックボックス以外は input を残さない
    if (tag === 'input' && out.type !== 'checkbox') return {};
    if (tag === 'a' && out.target === '_blank') {
        const rel = typeof out.rel === 'string' ? out.rel.split(/\s+/) : [];
        out.rel = [...new Set([...rel, 'noopener', 'noreferrer'])].join(' ');
    }
    return out;
}

/**
 * 生HTMLサニタイズ用 hast プラグイン（3パス構成）。
 * features.rawHtml: true と組み合わせて使う（生HTMLが要素ノードになる）。
 *
 * Sätteri では祖先要素への構造変更（removeNode / replaceNode / setField）が
 * 子孫要素へのパッチを落とすため、除去・展開・属性整理を別パスに分ける。
 * 順序は「危険タグ除去 → 未知タグ展開 → 属性の許可リスト化」。
 */
export function sanitizeRawHtml(): HastPluginDefinition[] {
    return [
        {
            name: 'sanitize-drop-dangerous',
            element: {
                filter: [...DROP_TAGS, 'input'],
                visit(node, ctx) {
                    const tag = node.tagName.toLowerCase();
                    if (tag === 'input') {
                        if (node.properties?.type !== 'checkbox') ctx.removeNode(node);
                        return;
                    }
                    ctx.removeNode(node);
                },
            },
            comment(node, ctx) {
                ctx.removeNode(node);
            },
        },
        {
            name: 'sanitize-unwrap-unknown',
            element: {
                filter: [], // 全要素
                visit(node, ctx) {
                    if (!ALLOWED_TAGS.has(node.tagName.toLowerCase())) {
                        // 未知タグはタグだけ外して子要素を残す
                        ctx.replaceNode(node, [...node.children]);
                    }
                },
            },
        },
        {
            name: 'sanitize-properties',
            element: {
                filter: [], // 全要素
                visit(node, ctx) {
                    const properties = sanitizeProperties(
                        node.tagName.toLowerCase(),
                        (node.properties ?? {}) as Record<string, unknown>,
                    );
                    // 変更が無い要素には触らない（子孫のパッチを落とさないため）
                    if (JSON.stringify(properties) !== JSON.stringify(node.properties ?? {})) {
                        ctx.setField(node, 'properties', properties);
                    }
                },
            },
        },
    ];
}
