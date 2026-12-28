/**
 * @lib/talk-render.ts
 * トーク投稿本文（frontmatter 内の Markdown 文字列）の描画。
 * 記事本文と同じ経路（ウィキリンク解決＋生HTMLサニタイズ）を通す。
 * コードブロックのシンタックスハイライトは付けない（投稿は短文想定）。
 */
import { markdownToHtml } from 'satteri';
import { remarkWikiLinks } from './wikilink';
import { sanitizeRawHtml } from './sanitize';
import { codeBlockHeader } from './code-block';
import { remarkDirectives } from './directives';

/**
 * 投稿本文 Markdown を安全な HTML に変換する。
 * @param body 投稿本文
 * @param locale 表示ロケール（ウィキリンクの解決先）
 * @param base ベースパス（末尾スラッシュあり可）
 * @returns HTML 文字列
 */
export function renderTalkPost(body: string, locale: string, base = '/'): string {
    // プラグインは同期のみのため結果は Promise にならない
    const result = markdownToHtml(body, {
        mdastPlugins: [remarkWikiLinks({ base, locale }), remarkDirectives({ base, locale })],
        hastPlugins: [...sanitizeRawHtml(), codeBlockHeader()],
        features: { rawHtml: true, directive: true },
    });
    return (result as { html: string }).html;
}
