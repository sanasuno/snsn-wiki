/**
 * @lib/markdown-pipeline.ts
 * Markdown描画パイプラインの共通定義
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 *
 * 記事本文（astro.config）・トーク投稿・include取り込みで同じ経路を使う。
 * remarkDirectives 本体は循環importを避けるため呼び出し側から注入する。
 */
import { markdownToHtml, type MdastPluginDefinition } from 'satteri';
import { remarkWikiLinks } from './wikilink';
import { sanitizeRawHtml } from './sanitize';
import { codeBlockHeader } from './code-block';
import { normalizeBase } from './url';
import { prefixBase } from './prefix-base';
import type { RemarkDirectivesFactory } from './directives/include';

export interface MarkdownPipelineOptions {
    /** ベースパス（末尾スラッシュ有無どちらでも可。既定はルート） */
    base?: string;
    /** 表示ロケール（ファイルに紐付かないMarkdown用） */
    locale?: string;
    /** includeの連鎖（内部用） */
    includeChain?: string[];
}

/** mdastプラグイン列（ウィキリンク＋独自記法）を作る関数 */
export function mdastPlugins(
    options: MarkdownPipelineOptions,
    remarkDirectives: RemarkDirectivesFactory
): MdastPluginDefinition[] {
    const base = normalizeBase(options.base);
    return [
        remarkWikiLinks({ base, locale: options.locale }),
        remarkDirectives({ base, locale: options.locale, includeChain: options.includeChain }),
    ];
}

/** hastプラグイン列（生HTMLサニタイズ＋コードブロックヘッダー）を作る関数 */
export function hastPlugins({ base, codeHeader = true }: { base?: string; codeHeader?: boolean } = {}) {
    return [
        // 生HTMLを要素化して許可リストで濾す（保存型XSS対策）
        ...sanitizeRawHtml(),
        // コードブロックの言語名＋コピーボタン（button を落とす
        // サニタイザの後段に置く）
        ...(codeHeader ? [codeBlockHeader()] : []),
        // ルート相対の href / src に base を補う
        prefixBase(base),
    ];
}

/** Markdown断片を安全なHTMLに変換する関数（ハイライトなし） */
export function renderMarkdownFragment(
    body: string,
    options: MarkdownPipelineOptions,
    remarkDirectives: RemarkDirectivesFactory,
    { codeHeader = true }: { codeHeader?: boolean } = {}
): string {
    // プラグインは同期のみのため結果は Promise にならない
    const result = markdownToHtml(body, {
        mdastPlugins: mdastPlugins(options, remarkDirectives),
        hastPlugins: hastPlugins({ base: options.base, codeHeader }),
        features: { rawHtml: true, directive: true },
    });
    return (result as { html: string }).html;
}
