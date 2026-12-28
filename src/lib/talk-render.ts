/**
 * @lib/talk-render.ts
 * トーク投稿本文（frontmatter 内の Markdown 文字列）の描画。
 * 記事本文と同じ経路（@lib/markdown-pipeline）を通す。
 * コードブロックのシンタックスハイライトは付けない（投稿は短文想定）。
 */
import { renderMarkdownFragment } from './markdown-pipeline';
import { remarkDirectives } from './directives/index';

/**
 * 投稿本文 Markdown を安全な HTML に変換する。
 * @param body 投稿本文
 * @param locale 表示ロケール（ウィキリンクの解決先）
 * @param base ベースパス（末尾スラッシュ有無どちらでも可。既定はルート）
 * @returns HTML 文字列
 */
export function renderTalkPost(body: string, locale: string, base = ''): string {
    return renderMarkdownFragment(body, { base, locale }, remarkDirectives);
}
