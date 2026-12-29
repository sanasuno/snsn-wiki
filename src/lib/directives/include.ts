/**
 * @lib/directives/include.ts
 * ::include 記法の描画（対象解決は @lib/include）
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 *
 * 再帰描画に必要な remarkDirectives 本体は、循環importを避けるため
 * 呼び出し側（directives/index.ts）から注入する。
 */
import type { MdastPluginDefinition } from 'satteri';
import { renderMarkdownFragment } from '../markdown-pipeline';
import { resolveIncludeTarget, includeTargetUrl } from '../include';
import { escapeHtml } from '../html';

/** remarkDirectives の生成関数（循環import回避のため注入する） */
export type RemarkDirectivesFactory = (options: {
    base?: string;
    locale?: string;
    includeChain?: string[];
}) => MdastPluginDefinition;

/** include の最大深さ（ダイヤモンド型の膨張もこれで頭打ちになる） */
const MAX_INCLUDE_DEPTH = 5;
let includeCounter = 0;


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
    chain: string[],
    remarkDirectives: RemarkDirectivesFactory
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

    let bodyHtml = renderMarkdownFragment(
        target.body,
        { base, locale: target.locale, includeChain: [...chain, target.id] },
        remarkDirectives,
        // ヘッダーはホスト側のパイプラインで一度だけ付ける
        { codeHeader: false }
    );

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
