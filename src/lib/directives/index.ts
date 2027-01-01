/**
 * @lib/directives/index.ts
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
 *
 * その他の記法（詳細は各 lib ドキュメントと利用ガイド参照）:
 *   :kbd[Ctrl+Shift+P]                 キー表示（@lib/kbd）
 *   :ps[×] :xb[A] :ns[A]               コントローラーボタン（@lib/controller）
 *   :color[テキスト]{keyword="fire"}   キーワード色付け（@lib/keyword-color）
 *   :ruby[漢字]{rt="かんじ"}            ルビ表示
 *   ::::tabs / :::tab[ラベル]          タブ表示（初期化は @scripts/tabs）
 *   ::::columns{cols=2} / :::col       カラムレイアウト
 *   ::datatable{src="..."}             データテーブル（@lib/datatable）
 *
 * 共通方針:
 * - 未知のブロックディレクティブ・未知の属性はタイプミスとしてエラー。
 * - 未知のインラインディレクティブは通常の文章でも起こるため元の文字列に戻す。
 * - エラーは公開ページに文言を出さず、例外でビルドを落とす。
 */
import type { MdastPluginDefinition } from 'satteri';
import { fileURLToPath } from 'node:url';
import { isLocale, locales, resolveLocale, localeFromContentPath } from '../locale';
import { text } from './mdast';
import { normalizeSlugLike } from '../slug-core';
import { parseDirective, buildInfobox } from './infobox';
import { buildTabs, buildColumns, buildNavbox, buildDatatable } from './layout';
import { buildKbd, buildColor, buildControllerButton, buildRuby, CONTROLLER_DIRECTIVES } from './inline';
import { renderIncludeHtml as renderIncludeHtmlWith } from './include';

/** 属性文字列（`bar=1 baz #id .cls`）を属性レコードに直す（復元候補の照合用） */
function parseAttributeString(text: string): Record<string, string> {
    const attrs: Record<string, string> = {};
    for (const m of text.matchAll(/([^\s=]+)(?:=("[^"]*"|'[^']*'|[^\s]+))?/g)) {
        const [, key, raw] = m;
        const value = raw === undefined ? '' : raw.replace(/^["']|["']$/g, '');
        if (key.startsWith('#')) attrs.id = key.slice(1);
        else if (key.startsWith('.')) attrs.class = attrs.class ? `${attrs.class} ${key.slice(1)}` : key.slice(1);
        else attrs[key] = value;
    }
    return attrs;
}

function attributesEqual(a: Record<string, string>, b: Record<string, string | null | undefined>): boolean {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key) => a[key] === (b[key] ?? ''));
}

/**
 * 未知のインラインディレクティブを元の文字列に戻す。
 * ノードには原文の書式（引用符の有無・ラベルの有無）が残らないため、
 * 原文から名前・ラベル・属性が一致する箇所を探してそのまま使う。
 * 見つからない場合は書式を保てる範囲で再構成する
 * （`:foo{bar=1}` を `:foo[]{bar="1"}` にしない）。
 */
function restoreUnknownTextDirective(
    node: { name: string; attributes?: Record<string, string | null | undefined> | null; children?: unknown[] },
    label: string,
    source: string,
    state: { lastSource: string; cursor: number },
): string {
    const attrs = node.attributes ?? {};
    const hasLabel = (node.children?.length ?? 0) > 0;
    if (source) {
        if (source !== state.lastSource) {
            state.lastSource = source;
            state.cursor = 0;
        }
        const pattern = new RegExp(`:${node.name}(?:\\[([^\\]]*)\\])?(?:\\{([^}]*)\\})?`, 'g');
        for (const from of [state.cursor, 0]) {
            pattern.lastIndex = from;
            let m: RegExpExecArray | null;
            while ((m = pattern.exec(source)) !== null) {
                const labelMatches = hasLabel
                    ? m[1] === label
                    : m[1] === undefined || m[1] === '';
                if (!labelMatches) continue;
                if (!attributesEqual(parseAttributeString(m[2] ?? ''), attrs)) continue;
                state.cursor = m.index + m[0].length;
                return m[0];
            }
        }
    }
    const attrText = Object.entries(attrs)
        .map(([key, value]) => {
            if (key === 'id') return `#${value}`;
            if (key === 'class') return String(value).split(/\s+/).map((c) => `.${c}`).join(' ');
            if (value == null || value === '') return key;
            return /^[^\s"'=<>`]+$/.test(value) ? `${key}=${value}` : `${key}="${value}"`;
        })
        .join(' ');
    return `:${node.name}${hasLabel ? `[${label}]` : ''}${attrText ? `{${attrText}}` : ''}`;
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
    // 未知ディレクティブの原文復元用カーソル
    const restoreState = { lastSource: '', cursor: 0 };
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
            if (node.name === 'navbox') {
                const attrs = node.attributes ?? {};
                for (const key of Object.keys(attrs)) {
                    if (key !== 'id') {
                        throw new Error(`[navbox] unknown attribute "${key}" (allowed: id)`);
                    }
                }
                const id = attrs.id ?? ctx.textContent(node as never).trim();
                if (!id) {
                    throw new Error('[navbox] id is required: ::navbox{id="..."}');
                }
                const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
                const locale = resolveLocale(options.locale, localeFromContentPath(filePath));
                ctx.replaceNode(node, buildNavbox(id, base, locale) as never);
                return;
            }
            if (node.name === 'datatable') {
                const attrs = node.attributes ?? {};
                for (const key of Object.keys(attrs)) {
                    if (key !== 'src' && key !== 'id') {
                        throw new Error(`[datatable] unknown attribute "${key}" (allowed: src, id)`);
                    }
                }
                const src = attrs.src ?? ctx.textContent(node as never).trim();
                if (!src) {
                    throw new Error('[datatable] src is required: ::datatable{src="..."}');
                }
                const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
                const locale = resolveLocale(options.locale, localeFromContentPath(filePath));
                ctx.replaceNode(
                    node,
                    buildDatatable(src, attrs.id ?? undefined, base, locale) as never
                );
                return;
            }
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
                const rawHost = filePath.match(/src[\\/]content[\\/]wiki[\\/](.+)\.md$/)?.[1]?.replace(/\\/g, '/');
                // include 側の ID（正規化済み）と同じ形にして比較する
                const [hostDir, ...hostRest] = rawHost?.split('/') ?? [];
                const host = rawHost ? `${hostDir}/${normalizeSlugLike(hostRest.join('/'))}` : undefined;
                const chain = options.includeChain ?? (host ? [host] : []);
                const hostLocale = host?.split('/')[0];
                if (attrs.locale && !isLocale(attrs.locale)) {
                    throw new Error(
                        `[include] unknown locale: "${attrs.locale}" (available: ${locales.join(', ')})`
                    );
                }
                const locale = resolveLocale(attrs.locale, options.locale, hostLocale);
                const html = renderIncludeHtmlWith(slug, locale, base, chain, remarkDirectives);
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
                const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
                const locale = resolveLocale(options.locale, localeFromContentPath(filePath));
                ctx.replaceNode(
                    node,
                    buildControllerButton(platform, ctx.textContent(node as never), locale) as never
                );
                return;
            }
            if (node.name === 'color') {
                const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
                const locale = resolveLocale(options.locale, localeFromContentPath(filePath));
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
            if (node.name === 'ruby') {
                ctx.replaceNode(
                    node,
                    buildRuby(ctx.textContent(node as never), node.attributes ?? {}) as never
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
            ctx.replaceNode(
                node,
                text(restoreUnknownTextDirective(node, label, ctx.source ?? '', restoreState)) as never
            );
        },
    };
}

/**
 * 記事を取り込んでHTML文字列にする関数（@components/Include 用の公開入口）
 * @param slug 対象記事のスラッグ（タイトル・alias可）
 * @param locale 希望ロケール
 * @param base ベースパス（末尾スラッシュなし）
 * @param chain 取り込み連鎖の記事ID列（ホスト記事を含む）
 */
export function renderIncludeHtml(
    slug: string,
    locale: string,
    base: string,
    chain: string[] = []
): string {
    return renderIncludeHtmlWith(slug, locale, base, chain, remarkDirectives);
}
