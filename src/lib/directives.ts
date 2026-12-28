/**
 * @lib/directives.ts
 * 記事本文の独自記法（ディレクティブ）を描画する Sätteri mdast プラグイン
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 *
 * 記法:
 *   :::infobox[タイトル]{src="characters" id="1" image="/images/a.png"}
 *   本文（Markdown可）
 *
 *   - ラベル: 値
 *   - ラベル2：値2
 *   :::
 *
 *   ::infobox{src="characters" id="1"}   （本文なしの葉形式）
 *
 * - 属性は src / id / title / image のみ。未知の属性はタイプミスとしてエラー。
 * - [タイトル] は title 属性・JSON のタイトルより優先される。
 * - 「ラベル: 値」形式の箇条書きはフィールド行になり、JSON の fields より優先される。
 *   それ以外の子要素は本文としてそのまま描画される。
 * - JSON が無い・形が違う場合は例外でビルドが落ちる（@lib/infobox と同じ方針）。
 *
 *   ::include{slug="development/lib/kbd"}   （記事の取り込み）
 *
 * - 対象記事の本文を同じ描画経路でHTML化して埋め込む。循環・深さ超過・
 *   存在しない記事は例外でビルドが落ちる。
 */
import { markdownToHtml, type MdastPluginDefinition } from 'satteri';
import { fileURLToPath } from 'node:url';
import { remarkWikiLinks, resolveWikiTarget, wikiHref } from './wikilink';
import { buildCache } from './slug';
import {
    getKeywordColor,
    searchTextForKeyword,
    isHexColor,
} from './keyword-color';
import { sanitizeRawHtml } from './sanitize';
import { codeBlockHeader } from './code-block';
import { resolveIncludeTarget, includeTargetUrl } from './include';
import { translations, defaultLocale } from '../i18n/i18n.config';
import { loadDataJson } from './data';
import { resolveInfoboxData, type InfoboxData, type InfoboxField } from './infobox';
import { parseKeys } from './kbd';
import {
    resolveControllerButton,
    PLATFORM_LABELS,
    type ControllerPlatform,
} from './controller';

/** mdast ノードの最小限の型（hName で任意タグとして描画させる） */
type MdNode = {
    type: string;
    children?: MdNode[];
    value?: string;
    data?: Record<string, unknown>;
    [key: string]: unknown;
};

const ALLOWED_ATTRS = new Set(['src', 'id', 'title', 'image']);

function element(tag: string, className: string, children: MdNode[]): MdNode {
    return {
        type: 'paragraph',
        data: { hName: tag, hProperties: className ? { className: [className] } : {} },
        children,
    };
}

function text(value: string): MdNode {
    return { type: 'text', value };
}

/**
 * 「ラベル: 値」形式の箇条書きをフィールド行に変換する。
 * 全項目が形式に合う場合のみ変換し、合わなければ null（通常の本文として扱う）。
 * 値側のインライン記法（強調・ウィキリンク等）はそのまま残す。
 */
function listToFields(node: MdNode): { label: string; value: MdNode[] }[] | null {
    if (node.type !== 'list' || node.ordered) return null;
    const fields: { label: string; value: MdNode[] }[] = [];
    for (const item of node.children ?? []) {
        const para = item.children?.length === 1 ? item.children[0] : undefined;
        const first = para?.type === 'paragraph' ? para.children?.[0] : undefined;
        if (!para || first?.type !== 'text' || typeof first.value !== 'string') return null;
        const m = first.value.match(/^([^:：]{1,60})[:：]\s*/);
        if (!m) return null;
        const rest = first.value.slice(m[0].length);
        const value: MdNode[] = [
            ...(rest ? [text(rest)] : []),
            ...((para.children ?? []).slice(1) as MdNode[]),
        ];
        fields.push({ label: m[1].trim(), value });
    }
    return fields.length > 0 ? fields : null;
}

interface ParsedDirective {
    attrs: Record<string, string>;
    labelTitle?: string;
    body: MdNode[];
    listFields?: { label: string; value: MdNode[] }[];
}

function parseDirective(
    node: { attributes?: Record<string, string | null | undefined> | null; children?: unknown[] },
    textContent: (n: never) => string
): ParsedDirective {
    const attrs: Record<string, string> = {};
    for (const [key, value] of Object.entries(node.attributes ?? {})) {
        if (!ALLOWED_ATTRS.has(key)) {
            throw new Error(`[infobox] unknown attribute "${key}" (allowed: src, id, title, image)`);
        }
        if (typeof value === 'string') attrs[key] = value;
    }

    let labelTitle: string | undefined;
    const body: MdNode[] = [];
    let listFields: ParsedDirective['listFields'];
    for (const child of (node.children ?? []) as MdNode[]) {
        if (child.data?.directiveLabel) {
            labelTitle = textContent(child as never).trim() || undefined;
            continue;
        }
        const fields = listFields === undefined ? listToFields(child) : null;
        if (fields) {
            listFields = fields;
            continue;
        }
        body.push(child);
    }
    return { attrs, labelTitle, body, listFields };
}

function buildInfobox(parsed: ParsedDirective, base: string): MdNode {
    const { attrs, labelTitle, body, listFields } = parsed;
    const data: InfoboxData = attrs.src
        ? resolveInfoboxData(loadDataJson(attrs.src), attrs.src, attrs.id)
        : {};
    if (!attrs.src && attrs.id) {
        throw new Error('[infobox] "id" requires "src"');
    }

    const title = labelTitle ?? attrs.title ?? data.title ?? '';
    const rawImage = attrs.image ?? data.image ?? '';
    const image =
        rawImage.startsWith('/') && base && !rawImage.startsWith(`${base}/`)
            ? `${base}${rawImage}`
            : rawImage;

    const children: MdNode[] = [];
    if (image) {
        children.push({
            type: 'paragraph',
            data: {
                hName: 'img',
                hProperties: {
                    className: ['infobox-image'],
                    src: image,
                    alt: title,
                    loading: 'lazy',
                    decoding: 'async',
                },
            },
            children: [],
        });
    }
    if (title) children.push(element('div', 'infobox-title', [text(title)]));

    if (body.length > 0) {
        children.push({
            type: 'blockquote',
            data: { hName: 'div', hProperties: { className: ['infobox-body'] } },
            children: body,
        });
    } else if (data.body) {
        children.push(element('div', 'infobox-body', [text(data.body)]));
    }

    const fields: { label: string; value: MdNode[] }[] =
        listFields ??
        (data.fields ?? []).map((field: InfoboxField) => ({
            label: field.label,
            value: [text(field.value)],
        }));
    if (fields.length > 0) {
        children.push({
            type: 'blockquote',
            data: { hName: 'dl', hProperties: { className: ['infobox-fields'] } },
            children: fields.map((field) => ({
                type: 'blockquote',
                data: { hName: 'div', hProperties: { className: ['infobox-field'] } },
                children: [
                    element('dt', 'infobox-field-label', [text(field.label)]),
                    element('dd', 'infobox-field-value', field.value),
                ],
            })),
        });
    }

    return {
        type: 'blockquote',
        data: { hName: 'aside', hProperties: { className: ['infobox'] } },
        children,
    };
}

/**
 * :kbd[Ctrl+Shift+P] を kbd 要素の組み合わせに変換する
 */
function buildKbd(keys: string): MdNode {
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
 * :color[テキスト]{keyword="fire" link nobold} を色付きテキストに変換する。
 * keyword 省略時はテキストから自動検索する。keyword が #rrggbb 形式なら直接指定。
 * link は属性値がリンク先（記事名・スラッグ・https URL）、値なしならテキスト自体がリンク先。
 */
function buildColor(
    label: string,
    attrs: Record<string, string | null | undefined>,
    base: string,
    locale: string
): MdNode {
    for (const key of Object.keys(attrs)) {
        if (key !== 'keyword' && key !== 'link' && key !== 'nobold') {
            throw new Error(
                `[color] unknown attribute "${key}" (allowed: keyword, link, nobold)`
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

    const classes = ['kw', ...(className ? [className] : [])];
    if (attrs.nobold === undefined) classes.push('kw-bold');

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


/**
 * ::::tabs / :::tab[ラベル] をタブ表示に変換する。
 * ナビゲーション生成と表示切替は @scripts/tabs が行う。
 * JS無効時は全パネルが縦に並んで読める。
 */
function buildTabs(node: MdNode, textContent: (n: never) => string): MdNode {
    const children = (node.children ?? []).filter(
        (child) => !(child.type === 'paragraph' && (child.data as { directiveLabel?: boolean })?.directiveLabel)
    );
    const panels: MdNode[] = [];
    for (const child of children) {
        if (child.type !== 'containerDirective' || child.name !== 'tab') {
            throw new Error('[tabs] ::::tabs may only contain :::tab[ラベル] panels');
        }
        const labelNode = child.children?.find(
            (c) => c.type === 'paragraph' && (c.data as { directiveLabel?: boolean })?.directiveLabel
        );
        const label = labelNode ? textContent(labelNode as never).trim() : '';
        if (!label) {
            throw new Error('[tabs] :::tab requires a label: :::tab[ラベル]');
        }
        panels.push({
            type: 'paragraph',
            data: {
                hName: 'div',
                hProperties: { className: ['tab-panel'], dataLabel: label },
            },
            children: (child.children ?? []).filter((c) => c !== labelNode),
        });
    }
    if (panels.length === 0) {
        throw new Error('[tabs] ::::tabs requires at least one :::tab[ラベル] panel');
    }
    return {
        type: 'paragraph',
        data: { hName: 'div', hProperties: { className: ['tabs'] } },
        children: panels,
    };
}


/**
 * ::::columns{cols=2} / :::col をカラムレイアウトに変換する。
 * cols は data-cols 属性で持つ（サニタイザが grid-template-columns を落とすため）。
 */
function buildColumns(node: MdNode): MdNode {
    const attrs = (node.attributes ?? {}) as Record<string, string | null | undefined>;
    for (const key of Object.keys(attrs)) {
        if (key !== 'cols') {
            throw new Error(`[columns] unknown attribute "${key}" (allowed: cols)`);
        }
    }
    let cols: string | undefined;
    if (attrs.cols !== undefined && attrs.cols !== null) {
        const n = Number(attrs.cols);
        if (!Number.isInteger(n) || n < 2 || n > 4) {
            throw new Error(`[columns] cols must be an integer between 2 and 4: "${attrs.cols}"`);
        }
        cols = String(n);
    }
    const children = (node.children ?? []).filter(
        (child) => !(child.type === 'paragraph' && (child.data as { directiveLabel?: boolean })?.directiveLabel)
    );
    const columns: MdNode[] = [];
    for (const child of children) {
        if (child.type !== 'containerDirective' || child.name !== 'col') {
            throw new Error('[columns] ::::columns may only contain :::col columns');
        }
        columns.push({
            type: 'paragraph',
            data: { hName: 'div', hProperties: { className: ['column'] } },
            children: child.children ?? [],
        });
    }
    if (columns.length === 0) {
        throw new Error('[columns] ::::columns requires at least one :::col column');
    }
    return {
        type: 'paragraph',
        data: {
            hName: 'div',
            hProperties: {
                className: ['columns'],
                ...(cols ? { dataCols: cols } : {}),
            },
        },
        children: columns,
    };
}

const CONTROLLER_DIRECTIVES: Record<string, ControllerPlatform> = {
    ps: 'PS',
    xb: 'XB',
    ns: 'NS',
};

/**
 * :ps[×] :xb[A] :ns[A] をコントローラーボタン表示に変換する。
 * 未知のボタンはタイプミスとしてエラーにする。
 */
function buildControllerButton(platform: ControllerPlatform, button: string): MdNode {
    const def = resolveControllerButton(platform, button.trim());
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


/** include の最大深さ（ダイヤモンド型の膨張もこれで頭打ちになる） */
const MAX_INCLUDE_DEPTH = 5;
let includeCounter = 0;

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * 記事を取り込んでHTML文字列にする関数
 * 循環検出は連鎖（chain）を再帰に明示的に引き回して行う。
 * @param slug 対象記事のスラッグ（タイトル・alias可）
 * @param locale 希望ロケール（無ければデフォルトへフォールバック）
 * @param base ベースパス（末尾スラッシュなし）
 * @param chain 取り込み連鎖の記事ID列（ホスト記事を含む）
 * @returns 取り込みHTML
 */
export function renderIncludeHtml(
    slug: string,
    locale: string,
    base: string,
    chain: string[] = []
): string {
    const target = resolveIncludeTarget(slug, locale);
    if (!target) {
        throw new Error(`[include] article not found: "${slug}"`);
    }
    if (chain.includes(target.id)) {
        throw new Error(
            `[include] circular reference: ${[...chain, target.id].join(' -> ')}`
        );
    }
    if (chain.length >= MAX_INCLUDE_DEPTH) {
        throw new Error(
            `[include] maximum depth ${MAX_INCLUDE_DEPTH} exceeded: ${[...chain, target.id].join(' -> ')}`
        );
    }

    const result = markdownToHtml(target.body, {
        mdastPlugins: [
            remarkWikiLinks({ base, locale: target.locale }),
            remarkDirectives({ base, locale: target.locale, includeChain: [...chain, target.id] }),
        ],
        hastPlugins: [...sanitizeRawHtml(), codeBlockHeader()],
        features: { rawHtml: true, directive: true },
    });
    let bodyHtml = (result as { html: string }).html;

    // 見出しIDなどがホスト記事と衝突しないよう接頭辞を付ける（内部アンカーも追随）
    const prefix = `include-${++includeCounter}-`;
    bodyHtml = bodyHtml
        .replace(/ id="([^"]+)"/g, ` id="${prefix}$1"`)
        .replace(/ href="#([^"]+)"/g, ` href="#${prefix}$1"`);

    const url = includeTargetUrl(target, base);
    return [
        '<div class="transclusion">',
        `<div class="transclusion-header"><a href="${escapeHtml(url)}">${escapeHtml(target.title)}</a></div>`,
        `<div class="transclusion-body">${bodyHtml}</div>`,
        '</div>',
    ].join('\n');
}

/**
 * 独自ディレクティブ記法（:::infobox / :kbd[...] / :ps[×] / ::include 等）を変換するプラグイン
 * @param options.base ベースパス（末尾スラッシュなし。ルート相対画像に補う）
 * @param options.locale 表示ロケール（ファイルに紐付かないMarkdown用）
 * @param options.includeChain includeの連鎖（内部用）
 */
export function remarkDirectives(
    options: { base?: string; locale?: string; includeChain?: string[] } = {}
): MdastPluginDefinition {
    const base = options.base?.replace(/\/$/, '') ?? '';
    const locales = Object.keys(translations);
    return {
        name: 'remark-directives',
        containerDirective(node, ctx) {
            if (node.name === 'columns') {
                ctx.replaceNode(node, buildColumns(node as never) as never);
                return;
            }
            if (node.name === 'col') {
                const parent = ctx.parent(node) as { type?: string; name?: string } | undefined;
                if (parent?.type === 'containerDirective' && parent?.name === 'columns') {
                    return;
                }
                throw new Error('[columns] :::col must be inside ::::columns');
            }
            if (node.name === 'tabs') {
                ctx.replaceNode(node, buildTabs(node as never, (n) => ctx.textContent(n)) as never);
                return;
            }
            if (node.name === 'tab') {
                // ::::tabs の中身は外側の buildTabs が処理する。
                // 置換後も元の :::tab ノードが訪問されるため、親が tabs なら何もしない。
                const parent = ctx.parent(node) as { type?: string; name?: string } | undefined;
                if (parent?.type === 'containerDirective' && parent?.name === 'tabs') {
                    return;
                }
                throw new Error('[tabs] :::tab must be inside ::::tabs');
            }
            if (node.name === 'include') {
                throw new Error('[include] container form :::include is not supported; use ::include{slug="..."}');
            }
            // 未知のディレクティブは既定では無言で消えるため、エラーにして気付けるようにする
            if (node.name !== 'infobox') {
                throw new Error(`[directives] unknown directive ":::${node.name}"`);
            }
            const parsed = parseDirective(node, (n) => ctx.textContent(n));
            ctx.replaceNode(node, buildInfobox(parsed, base) as never);
        },
        leafDirective(node, ctx) {
            if (node.name === 'include') {
                const attrs = node.attributes ?? {};
                for (const key of Object.keys(attrs)) {
                    if (key !== 'slug' && key !== 'locale') {
                        throw new Error(`[include] unknown attribute "${key}" (allowed: slug, locale)`);
                    }
                }
                const slug = attrs.slug ?? ctx.textContent(node as never).trim();
                if (!slug) {
                    throw new Error('[include] slug is required: ::include{slug="..."}');
                }
                // ホスト記事を連鎖の起点にして自己参照も検出する
                const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
                const host = filePath.match(/src[\\/]content[\\/]wiki[\\/](.+)\.md$/)?.[1]?.replace(/\\/g, '/');
                const chain = options.includeChain ?? (host ? [host] : []);
                const hostLocale = host?.split('/')[0];
                const locale =
                    attrs.locale && locales.includes(attrs.locale)
                        ? attrs.locale
                        : options.locale && locales.includes(options.locale)
                          ? options.locale
                          : hostLocale && locales.includes(hostLocale)
                            ? hostLocale
                            : defaultLocale;
                const html = renderIncludeHtml(slug, locale, base, chain);
                ctx.replaceNode(node, { type: 'html', value: html } as never);
                return;
            }
            if (node.name !== 'infobox') {
                throw new Error(`[directives] unknown directive "::${node.name}"`);
            }
            const parsed = parseDirective(
                { attributes: node.attributes, children: [] },
                (n) => ctx.textContent(n)
            );
            // 葉形式の [ラベル] はタイトルとして使う
            if (node.children?.length) {
                parsed.labelTitle =
                    ctx.textContent(node as never).trim() || parsed.labelTitle;
            }
            ctx.replaceNode(node, buildInfobox(parsed, base) as never);
        },
        textDirective(node, ctx) {
            const platform = CONTROLLER_DIRECTIVES[node.name];
            if (platform) {
                ctx.replaceNode(
                    node,
                    buildControllerButton(platform, ctx.textContent(node as never)) as never
                );
                return;
            }
            if (node.name === 'color') {
                const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
                const hostLocale = filePath.match(/src[\\/]content[\\/](?:wiki|talk)[\\/]([^\\/]+)/)?.[1];
                const locale =
                    options.locale && locales.includes(options.locale)
                        ? options.locale
                        : hostLocale && locales.includes(hostLocale)
                          ? hostLocale
                          : defaultLocale;
                ctx.replaceNode(
                    node,
                    buildColor(
                        ctx.textContent(node as never),
                        node.attributes ?? {},
                        base,
                        locale
                    ) as never
                );
                return;
            }
            if (node.name === 'kbd') {
                ctx.replaceNode(node, buildKbd(ctx.textContent(node as never)) as never);
                return;
            }
            if (node.name === 'infobox') {
                throw new Error('[infobox] inline form :infobox[...] is not supported; use :::infobox');
            }
            // 未知のインラインディレクティブは通常の文章でも起こる
            // （例: node:test の直後に [[...]] が続く）ため、元の文字列に戻す。
            // 既定の描画では無言で消えてしまう。
            const label = ctx.textContent(node as never);
            const attrs = Object.entries(node.attributes ?? {})
                .map(([key, value]) => (value == null ? key : `${key}="${value}"`))
                .join(' ');
            ctx.replaceNode(
                node,
                text(`:${node.name}[${label}]${attrs ? `{${attrs}}` : ''}`) as never
            );
        },
    };
}
